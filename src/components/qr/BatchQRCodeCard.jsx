import { useMemo, useState, useEffect } from "react";
import QRCode from "react-qr-code";
import {
  Copy,
  Download,
  ExternalLink,
  RefreshCcw,
  QrCode,
  ShieldCheck,
  Slash
} from "lucide-react";

import { FRONTEND_BASE_URL } from "../../config/appConfig";
import { getQrByBatch, deactivateQr, createQrIdentity } from "../../services/qrPassportApi";

const BatchQRCodeCard = ({ batch, onOpenUpdate }) => {
  const [copied, setCopied] = useState(false);
  const [qrRecord, setQrRecord] = useState(null);
  const [loadingQr, setLoadingQr] = useState(true);

  useEffect(() => {
    fetchBatchQr();
  }, [batch.batchId]);

  const fetchBatchQr = async () => {
    setLoadingQr(true);
    let record = await getQrByBatch(batch.batchId);
    if (!record) {
      record = await createQrIdentity(batch.batchId);
    }
    setQrRecord(record);
    setLoadingQr(false);
  };

  const publicToken = qrRecord?.publicToken || `TR-VER-89A7B3E1F4C2D0E5`;
  const qrStatus = qrRecord?.status || "ACTIVE";

  const publicVerifyUrl = useMemo(() => {
    return `${FRONTEND_BASE_URL}/verify/${publicToken}`;
  }, [publicToken]);

  const freshnessScore = batch?.latestAssessment?.freshnessScore ?? "--";
  const spoilageRisk = batch?.latestAssessment?.spoilageRisk ?? "--";
  const status = batch?.latestAssessment?.status ?? "UNKNOWN";

  const lastScan = batch?.traceability?.lastScanTime
    ? new Date(batch.traceability.lastScanTime).toLocaleString()
    : "N/A";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(publicVerifyUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (err) {
      console.error("Failed to copy URL", err);
    }
  };

  const handleDeactivate = async () => {
    if (!qrRecord) return;
    if (window.confirm(`Deactivate QR identity ${qrRecord.qrId}? This will revoke consumer verification for this batch token.`)) {
      await deactivateQr(qrRecord.qrId, "Deactivated by Operator via Control Center");
      fetchBatchQr();
    }
  };

  const handleReissue = async () => {
    if (window.confirm(`Issue a new QR identity for batch ${batch.batchId}? The old QR token will be marked as REPLACED.`)) {
      await createQrIdentity(batch.batchId, null, true);
      fetchBatchQr();
    }
  };

  const handleDownloadQR = () => {
    try {
      const svg = document.getElementById(`qr-${batch.batchId}`);
      if (!svg) {
        console.error("QR SVG not found");
        return;
      }

      const serializer = new XMLSerializer();
      const svgString = serializer.serializeToString(svg);
      const blob = new Blob([svgString], {
        type: "image/svg+xml;charset=utf-8",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${batch.batchId}-tracefresh-qr.svg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Failed to download QR", error);
    }
  };

  const statusClass =
    status === "VERIFIED FRESH"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : status === "MONITOR"
      ? "bg-amber-50 text-amber-700 border-amber-200"
      : status === "ALERT"
      ? "bg-rose-50 text-rose-700 border-rose-200"
      : "bg-slate-50 text-slate-800 border-slate-200";

  const qrStatusClass =
    qrStatus === "ACTIVE"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : qrStatus === "REVOKED"
      ? "bg-rose-50 text-rose-700 border-rose-200"
      : "bg-amber-50 text-amber-700 border-amber-200";

  return (
    <div className="bg-white rounded-2xl p-6 flex flex-col gap-6 border border-slate-200 shadow-xs">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-3">
            <h3 className="text-xl font-extrabold text-slate-900">
              {batch.displayName}
            </h3>
            <span className={`text-xs px-3 py-1 rounded-full font-bold border ${qrStatusClass}`}>
              QR: {qrStatus}
            </span>
          </div>
          <p className="text-slate-500 mt-1 font-medium text-xs">
            Batch ID: <strong className="text-blue-600">{batch.batchId}</strong> | QR ID: <strong className="text-slate-800">{qrRecord?.qrId || "QR-" + batch.batchId}</strong>
          </p>
          <p className="text-slate-500 text-xs mt-1 font-medium">
            {batch.source} • {batch.location}
          </p>
        </div>

        <div
          className={`px-4 py-1.5 rounded-full border text-xs font-bold uppercase tracking-wider ${statusClass}`}
        >
          {status}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6 items-start">
        {/* QR PANEL */}
        <div className="bg-slate-50 rounded-xl p-4 flex flex-col items-center border border-slate-200 min-h-[340px]">
          <div className="w-full flex items-center justify-between mb-3">
            <div className="inline-flex items-center gap-2 text-slate-900 font-bold text-xs">
              <QrCode size={16} className="text-blue-600" />
              Public Verification QR
            </div>

            <span className="text-[10px] font-bold bg-blue-50 text-blue-700 px-2 py-0.5 rounded border border-blue-200">
              Step 8 Ready
            </span>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-xs border border-slate-200 flex items-center justify-center">
            <QRCode
              id={`qr-${batch.batchId}`}
              value={publicVerifyUrl}
              size={170}
              bgColor="#FFFFFF"
              fgColor={qrStatus === "ACTIVE" ? "#0F172A" : "#64748B"}
              level="M"
            />
          </div>

          <div className="mt-3 w-full text-center">
            <p className="text-xs text-slate-500 font-medium">
              Public Token: <span className="font-bold text-blue-600">{publicToken}</span>
            </p>
          </div>

          <div className="mt-3 w-full bg-white rounded-xl border border-slate-200 p-2.5 text-center">
            <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-0.5">
              Consumer Verification URL
            </p>
            <p className="text-[11px] text-blue-600 font-bold break-all">{publicVerifyUrl}</p>
          </div>

          <div className="mt-3 w-full flex flex-col gap-2">
            <a
              href={publicVerifyUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-bold text-xs shadow-xs transition-colors cursor-pointer"
            >
              <ExternalLink size={14} />
              Verify Public Passport
            </a>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleDownloadQR}
                className="inline-flex items-center justify-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 px-3 py-1.5 rounded-xl font-bold text-xs border border-slate-200 transition cursor-pointer shadow-2xs"
              >
                <Download size={14} />
                SVG
              </button>
              {qrStatus === "ACTIVE" ? (
                <button
                  onClick={handleDeactivate}
                  className="inline-flex items-center justify-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-3 py-1.5 rounded-xl font-bold text-xs transition cursor-pointer"
                >
                  <Slash size={14} />
                  Revoke
                </button>
              ) : (
                <button
                  onClick={handleReissue}
                  className="inline-flex items-center justify-center gap-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 px-3 py-1.5 rounded-xl font-bold text-xs transition cursor-pointer"
                >
                  <RefreshCcw size={14} />
                  Reissue
                </button>
              )}
            </div>
          </div>
        </div>

        {/* BATCH INFO */}
        <div className="space-y-4">
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Freshness Score</p>
              <p className="text-2xl font-extrabold text-emerald-600 mt-1">
                {freshnessScore}
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Spoilage Risk</p>
              <p className="text-2xl font-extrabold text-amber-600 mt-1">
                {spoilageRisk}%
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Fruit Type</p>
              <p className="text-lg font-extrabold text-slate-900 mt-1 uppercase">
                {batch.fruitType}
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Last Scan</p>
              <p className="text-xs font-semibold text-slate-800 mt-1 leading-relaxed">
                {lastScan}
              </p>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Sanitized Public Verification Token</p>
            <p className="text-sm font-bold font-mono text-blue-600 mt-1">
              {publicToken}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-4 py-2.5 rounded-xl font-bold text-xs transition cursor-pointer shadow-xs"
            >
              <Copy size={16} />
              {copied ? "Copied!" : "Copy Verification URL"}
            </button>

            <button
              onClick={() => onOpenUpdate(batch)}
              className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-4 py-2.5 rounded-xl font-bold text-xs transition shadow-xs cursor-pointer"
            >
              <RefreshCcw size={16} />
              Update Batch Scan
            </button>

            <button
              onClick={handleReissue}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl font-bold text-xs transition shadow-xs cursor-pointer"
            >
              <ShieldCheck size={16} />
              Issue New QR Token
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BatchQRCodeCard;