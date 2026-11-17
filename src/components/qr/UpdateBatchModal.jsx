import { useEffect, useState } from "react";
import { ingestBatchScan } from "../../services/batchApi";

const UpdateBatchModal = ({ batch, isOpen, onClose, onBatchUpdated }) => {
  const [form, setForm] = useState({
    visualClass: "",
    confidence: 0.9,
    temperature: 25,
    humidity: 60,
    mq135: 180,
    node: ""
  });

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (batch) {
      setForm({
        visualClass:
          batch.latestAssessment?.visualClass || `fresh${batch.fruitType}`,
        confidence: batch.latestAssessment?.confidence ?? 0.9,
        temperature: batch.latestSensors?.temperature ?? 25,
        humidity: batch.latestSensors?.humidity ?? 60,
        mq135: batch.latestSensors?.mq135 ?? 180,
        node: batch.traceability?.node || batch.location || ""
      });
    }
  }, [batch]);

  if (!isOpen || !batch) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: ["confidence", "temperature", "humidity", "mq135"].includes(name)
        ? value
        : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");

    try {
      const payload = {
        fruitType: batch.fruitType,
        visualClass: form.visualClass,
        confidence: Number(form.confidence),
        temperature: Number(form.temperature),
        humidity: Number(form.humidity),
        mq135: Number(form.mq135),
        node: form.node
      };

      const updated = await ingestBatchScan(batch.batchId, payload);
      onBatchUpdated(updated);
      onClose();
    } catch (error) {
      console.error(error);
      setErrorMsg(error.message || "Failed to ingest batch scan");
    } finally {
      setSaving(false);
    }
  };

  const expectedFreshClass = `fresh${batch.fruitType}`;

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto border border-slate-200 text-slate-900">
        <div className="p-6 md:p-8 space-y-6">
          <div className="flex items-start justify-between gap-4 border-b pb-4 border-slate-100">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Ingest New Batch Scan
              </h2>
              <p className="text-slate-500 text-sm mt-1">
                Submit fresh sensor and visual scan inputs. TraceFresh AI will
                automatically assess freshness, spoilage risk, and advisory status.
              </p>
            </div>

            <button
              onClick={onClose}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl px-4 py-2 text-xs border border-slate-200 transition cursor-pointer"
            >
              Close
            </button>
          </div>

          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
            <p className="text-slate-900 font-bold text-base">{batch.displayName}</p>
            <p className="text-slate-500 text-xs mt-0.5">Batch ID: <span className="font-mono font-bold text-slate-700">{batch.batchId}</span></p>
            <p className="text-slate-500 text-xs mt-1">
              Expected fresh visual class:{" "}
              <span className="font-semibold text-blue-600">
                {expectedFreshClass}
              </span>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              <Input
                label="Visual Class"
                name="visualClass"
                value={form.visualClass}
                onChange={handleChange}
                placeholder={expectedFreshClass}
              />

              <Input
                label="Confidence"
                name="confidence"
                type="number"
                step="0.01"
                min="0"
                max="1"
                value={form.confidence}
                onChange={handleChange}
              />

              <Input
                label="Temperature °C"
                name="temperature"
                type="number"
                step="0.1"
                value={form.temperature}
                onChange={handleChange}
              />

              <Input
                label="Humidity %"
                name="humidity"
                type="number"
                step="0.1"
                value={form.humidity}
                onChange={handleChange}
              />

              <Input
                label="MQ135"
                name="mq135"
                type="number"
                step="1"
                value={form.mq135}
                onChange={handleChange}
              />

              <Input
                label="Traceability Node"
                name="node"
                value={form.node}
                onChange={handleChange}
                placeholder="Warehouse / transport node"
              />
            </div>

            <div className="bg-blue-50/70 border border-blue-200/60 rounded-2xl p-5">
              <h3 className="text-sm font-bold text-slate-900 mb-1.5">
                What TraceFresh AI will calculate automatically
              </h3>
              <ul className="text-slate-600 text-xs leading-relaxed list-disc pl-5 space-y-0.5">
                <li>Freshness score</li>
                <li>Shelf life estimate</li>
                <li>Spoilage risk percentage</li>
                <li>Risk level and status</li>
                <li>Quality advisory and suspicious quality flag</li>
                <li>Reason codes and storage condition summary</li>
              </ul>
            </div>

            {errorMsg && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl p-4 text-xs font-semibold">
                {errorMsg}
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs border border-slate-200 transition cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm disabled:opacity-60 transition cursor-pointer"
              >
                {saving ? "Ingesting..." : "Run TraceFresh Scan"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

const Input = ({ label, ...props }) => (
  <div>
    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
      {label}
    </label>
    <input
      {...props}
      className="w-full border border-slate-200 bg-slate-50 text-slate-900 rounded-xl px-4 py-2.5 text-xs outline-none focus:bg-white focus:border-blue-500 transition-colors"
    />
  </div>
);

export default UpdateBatchModal;