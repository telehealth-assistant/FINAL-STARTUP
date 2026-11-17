import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

function DashboardLayout({ children }) {
  return (
    <div className="flex h-screen bg-[#F0F4FF] text-slate-900 antialiased overflow-hidden relative">
      <Sidebar />

      <main className="ml-64 flex-1 h-screen overflow-y-auto bg-[#F0F4FF] relative z-10 bg-grid-pattern">
        <Topbar />

        <div className="p-6 md:p-8 space-y-6 max-w-[1700px] mx-auto pb-16">
          {children}
        </div>
      </main>
    </div>
  );
}

export default DashboardLayout;