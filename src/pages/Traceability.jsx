function Traceability() {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Product Traceability & Batch Passport
            </h1>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              ● VERIFIED PASSPORT
            </span>
          </div>
          <p className="text-slate-500 text-xs mt-1 font-medium">
            End-to-end supply chain origin tracking, batch quality diagnostics, and environmental chain of custody.
          </p>
        </div>
      </div>

      {/* Product Summary */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 space-y-4 shadow-xs relative overflow-hidden">
        <h2 className="text-xl font-extrabold text-slate-900 tracking-tight border-b border-slate-200 pb-3">
          Product & Shipment Information
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Batch ID</span>
            <span className="text-base font-extrabold text-blue-600 mt-1 block">TF-APPLE-001</span>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Product Produce</span>
            <span className="text-base font-extrabold text-slate-900 capitalize mt-1 block">Fresh Red Apple</span>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Origin Farm</span>
            <span className="text-base font-extrabold text-slate-900 mt-1 block">Coimbatore Organic Farm</span>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Harvest Date</span>
            <span className="text-base font-extrabold text-slate-900 mt-1 block">18 June 2026</span>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Current Location</span>
            <span className="text-base font-extrabold text-blue-600 mt-1 block">Chennai Retail Store</span>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Last Updated</span>
            <span className="text-base font-extrabold text-slate-900 mt-1 block">19 June 2026 02:45 PM</span>
          </div>
        </div>
      </div>

      {/* Quality Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 space-y-4 shadow-xs relative overflow-hidden">
        <h2 className="text-xl font-extrabold text-slate-900 tracking-tight border-b border-slate-200 pb-3">
          Quality Assessment Diagnostics
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Health Score</h3>
            <p className="text-3xl font-extrabold text-emerald-600 mt-1">
              94 / 100
            </p>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Freshness Rating</h3>
            <p className="text-3xl font-extrabold text-emerald-600 mt-1">
              FRESH
            </p>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">AI Model Confidence</h3>
            <p className="text-3xl font-extrabold text-blue-600 mt-1">
              96.4%
            </p>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Batch Status</h3>
            <p className="text-3xl font-extrabold text-emerald-600 mt-1">
              SAFE
            </p>
          </div>
        </div>
      </div>

      {/* Journey */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 space-y-4 shadow-xs relative overflow-hidden">
        <h2 className="text-xl font-extrabold text-slate-900 tracking-tight border-b border-slate-200 pb-3">
          Product Supply Chain Journey
        </h2>

        <div className="space-y-3 text-sm">
          {[
            { icon: "🌱", text: "Harvested at Coimbatore Farm", sub: "Verified origin coordinates & organic harvest protocol" },
            { icon: "📦", text: "Quality Checked & Packed", sub: "Optical surface check passed (0 mold, 0 bruising)" },
            { icon: "🚚", text: "Transported Under Controlled Conditions", sub: "Cold chain maintained at 4.5°C during 180 km transit" },
            { icon: "🏬", text: "Stored at Distribution Center", sub: "Inbound warehouse inspection score 95/100" },
            { icon: "🛒", text: "Delivered to Retail Store", sub: "Available on retail shelves — Freshness guaranteed" }
          ].map((step, idx) => (
            <div key={idx} className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex items-center justify-between hover:bg-slate-100 transition-colors">
              <div className="flex items-center gap-3">
                <span className="text-2xl p-2 bg-white rounded-xl border border-slate-200 shadow-2xs">{step.icon}</span>
                <div>
                  <p className="font-extrabold text-slate-900 text-sm">{step.text}</p>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">{step.sub}</p>
                </div>
              </div>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                ✓ VERIFIED
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Storage Conditions */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 space-y-4 shadow-xs relative overflow-hidden">
        <h2 className="text-xl font-extrabold text-slate-900 tracking-tight border-b border-slate-200 pb-3">
          Monitored Storage Conditions
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Average Temperature</h3>
            <p className="text-2xl font-extrabold text-amber-600 mt-1">24.8°C</p>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Relative Humidity</h3>
            <p className="text-2xl font-extrabold text-blue-600 mt-1">62%</p>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Ethylene Gas Level</h3>
            <p className="text-2xl font-extrabold text-emerald-600 mt-1">0.21 ppm</p>
          </div>
        </div>
      </div>

      {/* AI Inspection Report & Sustainability */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 shadow-xs">
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
            AI Inspection Report
          </h2>
          <p className="text-xs text-slate-700 font-medium leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200">
            Latest inspection indicates the fruit is in fresh condition with low spoilage risk. Environmental parameters remain strictly within acceptable safety limits.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 shadow-xs">
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
            Sustainability & Compliance Information
          </h2>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-200">
              <span className="text-slate-500 font-bold">Food Waste Risk</span>
              <span className="font-extrabold text-emerald-700">LOW</span>
            </div>
            <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-200">
              <span className="text-slate-500 font-bold">Remaining Shelf Life</span>
              <span className="font-extrabold text-slate-900">9 Days</span>
            </div>
            <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-200">
              <span className="text-slate-500 font-bold">Supply Chain Compliance</span>
              <span className="font-extrabold text-emerald-700">✓ VERIFIED</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Traceability;