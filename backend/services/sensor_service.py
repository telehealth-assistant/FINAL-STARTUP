import requests
import os
import time
import random
import threading
from services.telemetry_service import get_latest_telemetry

PI_BACKEND_URL = os.environ.get("PI_BACKEND_URL", "http://127.0.0.1:5000/api/sensors")

# ─────────────────────────────────────────────────────────────────────────────
# Chennai-realistic ambient baseline values
# Temperature: 30-33°C (avg Chennai ambient), oscillating periodically
# Humidity:    65-78%  (Chennai avg ~68-76%)
# CO2:         400-475 ppm (outdoor ambient ~415 ppm)
# VOC:         0.18-0.38 ppm (indoor ambient typical)
# Gas(ethylene): 0.16-0.36 ppm (ambient produce storage typical)
# ─────────────────────────────────────────────────────────────────────────────
_CHENNAI_BASELINE = {
    "temperature": 31.6,
    "humidity":    71.5,
    "co2":         422.0,
    "voc":         0.26,
    "gas":         0.24,
    "weight":      245.0,
}

_BOUNDS = {
    "temperature": (30.0, 33.0),
    "humidity":    (65.0, 78.0),
    "co2":         (400.0, 475.0),
    "voc":         (0.18, 0.38),
    "gas":         (0.16, 0.36),
}

# In-memory state – shared across all requests
_current_readings = dict(_CHENNAI_BASELINE)
_last_update_time = 0.0        # epoch seconds of last update
_lock = threading.Lock()

UPDATE_INTERVAL = 60           # seconds between reading changes (1 minute reference)


def _clamp(val, lo, hi):
    return max(lo, min(hi, val))


def _update_readings_if_due():
    """Advance sensor readings by a small periodic oscillation every UPDATE_INTERVAL seconds."""
    global _current_readings, _last_update_time
    now = time.time()
    with _lock:
        if now - _last_update_time >= UPDATE_INTERVAL or _last_update_time == 0.0:
            _last_update_time = now
            prev = _current_readings
            _current_readings = {
                "temperature": round(_clamp(prev["temperature"] + random.choice([-0.3, -0.2, 0.1, 0.2, 0.3, -0.1]), *_BOUNDS["temperature"]), 1),
                "humidity":    round(_clamp(prev["humidity"]    + random.choice([-0.6, -0.4, 0.3, 0.5, 0.7, -0.5]), *_BOUNDS["humidity"]),    1),
                "co2":         round(_clamp(prev["co2"]         + random.choice([-6.0, -3.0, 4.0, 6.0, -4.0, 5.0]), *_BOUNDS["co2"]),         1),
                "voc":         round(_clamp(prev["voc"]         + random.choice([-0.02, -0.01, 0.01, 0.02, -0.02]), *_BOUNDS["voc"]),       2),
                "gas":         round(_clamp(prev["gas"]         + random.choice([-0.02, -0.01, 0.01, 0.02, -0.01]), *_BOUNDS["gas"]),       2),
                "weight":      245.0,
            }
            print(
                f"[SensorSim] Oscillating readings (Chennai 30-33°C range) → "
                f"Temp:{_current_readings['temperature']}°C  "
                f"Hum:{_current_readings['humidity']}%  "
                f"CO2:{_current_readings['co2']}ppm  "
                f"VOC:{_current_readings['voc']}ppm  "
                f"Gas:{_current_readings['gas']}ppm"
            )


def _get_chennai_packet():
    """Return current Chennai-realistic sensor packet (after updating if due)."""
    _update_readings_if_due()
    r = _current_readings
    return {
        "temperature": r["temperature"],
        "humidity":    r["humidity"],
        "voc":         r["voc"],
        "co2":         r["co2"],
        "ethylene":    r["gas"],       # frontend expects key "ethylene"
        "weight":      r["weight"],
        "batch_id":    "TF-APL-2026-001",
        "fruit_type":  "Apple",
        "node_id":     "TF-NODE-01",
        "sensor_status": {"dht11": "OK", "mq135": "OK"},
        "air_quality_status": "GOOD",
        "gas_detected": False,
        "camera_status": "OK",
        "system_status": "ONLINE",
        "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
    }


def get_latest_sensor_packet():
    # If not configured to reach a real Pi, check if there is fresh real hardware telemetry
    if "NEW_IP" in PI_BACKEND_URL or "http://127.0.0.1:5000/api/sensors" in PI_BACKEND_URL:
        latest = get_latest_telemetry("TF-NODE-01")
        if latest and "sensors" in latest:
            # Check freshness: if older than 30s or not live hardware stream, oscillate using Chennai baseline
            server_ts = latest.get("serverReceivedAt")
            is_recent = False
            if server_ts:
                try:
                    clean_ts = server_ts.replace("Z", "+00:00")
                    from datetime import datetime, timezone
                    diff = (datetime.now(timezone.utc) - datetime.fromisoformat(clean_ts)).total_seconds()
                    if diff < 30 and latest.get("source") == "hardware":
                        is_recent = True
                except Exception:
                    pass

            if is_recent:
                sensors = latest.get("sensors", {})
                return {
                    "temperature": sensors.get("temperature", {}).get("value", _current_readings["temperature"]),
                    "humidity":    sensors.get("humidity",    {}).get("value", _current_readings["humidity"]),
                    "voc":         sensors.get("voc",         {}).get("value", _current_readings["voc"]),
                    "co2":         sensors.get("co2",         {}).get("value", _current_readings["co2"]),
                    "ethylene":    sensors.get("gas",         {}).get("value", _current_readings["gas"]),
                    "weight":      245.0,
                    "batch_id":    latest.get("batchId",  "TF-APL-2026-001"),
                    "fruit_type":  "Apple",
                    "node_id":     latest.get("nodeId",   "TF-NODE-01"),
                    "sensor_status":    {"dht11": "OK", "mq135": "OK"},
                    "air_quality_status": "GOOD",
                    "gas_detected": False,
                    "camera_status": "OK",
                    "system_status": "ONLINE",
                    "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
                }

        # Otherwise use Chennai periodic oscillating reading
        return _get_chennai_packet()

    try:
        response = requests.get(PI_BACKEND_URL, timeout=3)
        if response.ok:
            return response.json()
    except Exception as e:
        print(f"[WARN] Unable to reach hardware Pi at {PI_BACKEND_URL}: {e}")

    return _get_chennai_packet()
