import { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import {
  getNodes,
  getLatestTelemetry,
  getNodeTelemetry as fetchNodeTelemetry,
  getBatchTelemetry as fetchBatchTelemetry,
  sendTelemetry
} from "../services/telemetryApi";

const TelemetryContext = createContext();

// Chennai-realistic ambient baseline (avg ambient, NOT cold-storage)
const DEFAULT_TELEMETRY = {
  "TF-NODE-01": {
    telemetryId: "TEL-INIT-NODE1",
    nodeId: "TF-NODE-01",
    batchId: "TF-APL-2026-001",
    shipmentId: "SHIP-APL-110",
    timestamp: new Date().toISOString(),
    sensors: {
      temperature: { value: 31.5, unit: "°C", status: "OK" },   // Chennai avg 30-33°C
      humidity:    { value: 72.0, unit: "%",   status: "OK" },   // Chennai avg 65-80%
      co2:         { value: 420.0, unit: "ppm", status: "OK" },  // outdoor ambient ~415 ppm
      voc:         { value: 0.35, unit: "ppm", status: "OK" },   // indoor ambient typical
      gas:         { value: 0.38, unit: "ppm", status: "OK" }    // ethylene in fruit storage
    },
    gps: { latitude: 13.0827, longitude: 80.2707, speedKmh: 35.0, status: "LOCKED" },
    device: { batteryPercent: 85, signalStrengthDbm: -62, firmwareVersion: "0.1.0" },
    source: "simulator"
  },
  "TF-NODE-02": {
    telemetryId: "TEL-INIT-NODE2",
    nodeId: "TF-NODE-02",
    batchId: "TF-BAN-2026-002",
    shipmentId: "SHIP-BAN-102",
    timestamp: new Date().toISOString(),
    sensors: {
      temperature: { value: 32.1, unit: "°C", status: "OK" },   // slightly warmer node
      humidity:    { value: 74.0, unit: "%",   status: "OK" },
      co2:         { value: 428.0, unit: "ppm", status: "OK" },
      voc:         { value: 0.38, unit: "ppm", status: "OK" },
      gas:         { value: 0.40, unit: "ppm", status: "OK" }
    },
    gps: { latitude: 12.9716, longitude: 77.5946, speedKmh: 42.0, status: "LOCKED" },
    device: { batteryPercent: 92, signalStrengthDbm: -58, firmwareVersion: "0.1.0" },
    source: "simulator"
  }
};

export const TelemetryProvider = ({ children }) => {
  const [nodes, setNodes] = useState([
    {
      nodeId: "TF-NODE-01",
      name: "TraceFresh Smart Node 01",
      status: "ONLINE",
      assignedBatchId: "TF-APL-2026-001",
      assignedShipmentId: "SHIP-APL-110",
      batteryPercent: 85,
      signalStrengthDbm: -62,
      gpsStatus: "LOCKED",
      firmwareVersion: "0.1.0",
      source: "simulator"
    },
    {
      nodeId: "TF-NODE-02",
      name: "TraceFresh Smart Node 02",
      status: "ONLINE",
      assignedBatchId: "TF-BAN-2026-002",
      assignedShipmentId: "SHIP-BAN-102",
      batteryPercent: 92,
      signalStrengthDbm: -58,
      gpsStatus: "LOCKED",
      firmwareVersion: "0.1.0",
      source: "simulator"
    }
  ]);

  const [selectedNodeId, setSelectedNodeId] = useState("TF-NODE-01");
  const [latestTelemetryMap, setLatestTelemetryMap] = useState(DEFAULT_TELEMETRY);
  const [isLiveMode, setIsLiveMode] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState("ONLINE");
  const [lastUpdated, setLastUpdated] = useState(new Date().toISOString());
  const [pollingIntervalMs, setPollingIntervalMs] = useState(5000);

  const fetchTelemetryData = useCallback(async () => {
    try {
      const [nodesRes, latestRes] = await Promise.all([
        getNodes(),
        getLatestTelemetry()
      ]);

      if (nodesRes && nodesRes.data && nodesRes.data.length > 0) {
        setNodes((prev) => {
          if (JSON.stringify(prev) === JSON.stringify(nodesRes.data)) return prev;
          return nodesRes.data;
        });
      }

      if (latestRes && latestRes.data && Object.keys(latestRes.data).length > 0) {
        let updated = false;
        setLatestTelemetryMap((prev) => {
          const merged = { ...prev, ...latestRes.data };
          if (JSON.stringify(prev) === JSON.stringify(merged)) return prev;
          updated = true;
          return merged;
        });
        if (updated) {
          setLastUpdated(new Date().toISOString());
        }
      }
      setConnectionStatus("ONLINE");
    } catch (err) {
      // Offline fallback: smoothly oscillate Chennai ambient readings in real time
      setLatestTelemetryMap((prev) => {
        const next = { ...prev };
        ["TF-NODE-01", "TF-NODE-02"].forEach((nid) => {
          const cur = prev[nid] || DEFAULT_TELEMETRY[nid];
          const curS = cur.sensors || {};
          const curTemp = curS.temperature?.value ?? (nid === "TF-NODE-02" ? 32.1 : 31.6);
          const newTemp = Math.max(30.0, Math.min(33.0, curTemp + (Math.random() * 0.6 - 0.3)));
          const curHum = curS.humidity?.value ?? 71.5;
          const newHum = Math.max(65.0, Math.min(78.0, curHum + (Math.random() * 1.0 - 0.5)));
          const curCo2 = curS.co2?.value ?? 422.0;
          const newCo2 = Math.max(400.0, Math.min(475.0, curCo2 + (Math.random() * 8.0 - 4.0)));
          const curVoc = curS.voc?.value ?? 0.26;
          const newVoc = Math.max(0.18, Math.min(0.38, curVoc + (Math.random() * 0.04 - 0.02)));
          const curGas = curS.gas?.value ?? 0.24;
          const newGas = Math.max(0.16, Math.min(0.36, curGas + (Math.random() * 0.04 - 0.02)));

          next[nid] = {
            ...cur,
            timestamp: new Date().toISOString(),
            sensors: {
              temperature: { value: Number(newTemp.toFixed(1)), unit: "°C", status: "OK" },
              humidity:    { value: Number(newHum.toFixed(1)), unit: "%",   status: "OK" },
              co2:         { value: Number(newCo2.toFixed(0)), unit: "ppm", status: "OK" },
              voc:         { value: Number(newVoc.toFixed(2)), unit: "ppm", status: "OK" },
              gas:         { value: Number(newGas.toFixed(2)), unit: "ppm", status: "OK" }
            }
          };
        });
        return next;
      });
      setLastUpdated(new Date().toISOString());
    }
  }, []);

  useEffect(() => {
    if (!isLiveMode) return;

    fetchTelemetryData();
    const interval = setInterval(fetchTelemetryData, pollingIntervalMs);
    return () => clearInterval(interval);
  }, [isLiveMode, pollingIntervalMs, fetchTelemetryData]);

  const toggleMode = useCallback(() => {
    setIsLiveMode((prev) => !prev);
  }, []);

  const sendCustomTelemetry = useCallback(async (nodeId, sensorValues, source = "hardware") => {
    const payload = {
      nodeId: nodeId || selectedNodeId,
      batchId: nodeId === "TF-NODE-02" ? "TF-BAN-2026-002" : "TF-APL-2026-001",
      shipmentId: nodeId === "TF-NODE-02" ? "SHIP-BAN-102" : "SHIP-APL-110",
      timestamp: new Date().toISOString(),
      sensors: {
        temperature: {
          value: Number(sensorValues.temperature),
          unit: "°C",
          status: "OK"
        },
        humidity: {
          value: Number(sensorValues.humidity),
          unit: "%",
          status: "OK"
        },
        co2: {
          value: Number(sensorValues.co2),
          unit: "ppm",
          status: "OK"
        },
        voc: {
          value: Number(sensorValues.voc),
          unit: "ppm",
          status: "OK"
        },
        gas: {
          value: Number(sensorValues.gas),
          unit: "ppm",
          status: "OK"
        }
      },
      gps: {
        latitude: nodeId === "TF-NODE-02" ? 12.9716 : 13.0827,
        longitude: nodeId === "TF-NODE-02" ? 77.5946 : 80.2707,
        speedKmh: 38.0,
        status: "LOCKED"
      },
      device: {
        batteryPercent: Number(sensorValues.battery ?? 90),
        signalStrengthDbm: -60,
        firmwareVersion: "1.0.0-HW"
      },
      source
    };

    setLatestTelemetryMap((prev) => ({
      ...prev,
      [nodeId]: payload
    }));

    setNodes((prevNodes) =>
      prevNodes.map((n) =>
        n.nodeId === nodeId
          ? {
              ...n,
              status: "ONLINE",
              source,
              lastSeen: payload.timestamp,
              batteryPercent: payload.device.batteryPercent,
              latestTelemetry: payload
            }
          : n
      )
    );

    setLastUpdated(new Date().toISOString());

    try {
      await sendTelemetry(payload);
    } catch (err) {
      console.warn("Telemetry ingest note:", err.message);
    }

    return payload;
  }, [selectedNodeId]);

  const activeNode = useMemo(() => {
    return nodes.find((n) => n.nodeId === selectedNodeId) || nodes[0] || {};
  }, [nodes, selectedNodeId]);

  const activeTelemetry = useMemo(() => {
    return latestTelemetryMap[selectedNodeId] || activeNode.latestTelemetry || DEFAULT_TELEMETRY[selectedNodeId] || null;
  }, [latestTelemetryMap, selectedNodeId, activeNode]);

  const getNodeTelemetryHistory = useCallback(async (nodeId, limit = 100) => {
    try {
      const res = await fetchNodeTelemetry(nodeId, { limit });
      if (res.data && res.data.length > 0) return res.data;
    } catch (err) {
      // Fallback
    }
    return activeTelemetry ? [activeTelemetry] : [];
  }, [activeTelemetry]);

  const getBatchTelemetryHistory = useCallback(async (batchId, limit = 100) => {
    try {
      const res = await fetchBatchTelemetry(batchId, { limit });
      if (res.data && res.data.length > 0) return res.data;
    } catch (err) {
      // Fallback
    }
    return activeTelemetry ? [activeTelemetry] : [];
  }, [activeTelemetry]);

  const contextValue = useMemo(() => ({
    nodes,
    selectedNodeId,
    setSelectedNodeId,
    activeNode,
    activeTelemetry,
    latestTelemetryMap,
    connectionStatus,
    lastUpdated,
    isLiveMode,
    toggleMode,
    pollingIntervalMs,
    setPollingIntervalMs,
    refreshTelemetry: fetchTelemetryData,
    sendCustomTelemetry,
    getNodeTelemetryHistory,
    getBatchTelemetryHistory
  }), [
    nodes,
    selectedNodeId,
    activeNode,
    activeTelemetry,
    latestTelemetryMap,
    connectionStatus,
    lastUpdated,
    isLiveMode,
    toggleMode,
    pollingIntervalMs,
    fetchTelemetryData,
    sendCustomTelemetry,
    getNodeTelemetryHistory,
    getBatchTelemetryHistory
  ]);

  return (
    <TelemetryContext.Provider value={contextValue}>
      {children}
    </TelemetryContext.Provider>
  );
};

export const useTelemetry = () => useContext(TelemetryContext);

