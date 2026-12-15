import { useState, useEffect } from "react";
import {
  Leaf,
  LayoutDashboard,
  Upload,
  MapPin,
  FileText,
  Settings,
  Bell,
  Menu,
  Recycle,
  ArrowRight,
  Activity,
} from "lucide-react";
import ReportWaste from "./components/ReportWaste";
import MyReports from "./components/MyReports";
import WasteCategoryChart from "./components/WasteCategoryChart";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [reports, setReports] = useState([]);
  const [refreshReports, setRefreshReports] = useState(0);

  useEffect(() => {
    async function fetchReports() {
      try {
        const response = await fetch(
          "https://5do76hf5s2.execute-api.ap-south-1.amazonaws.com/reports",
        );

        if (!response.ok) {
          throw new Error("Failed to fetch reports");
        }

        const data = await response.json();
        setReports(data.reports || []);
      } catch (error) {
        console.error("Dashboard reports error:", error);
      }
    }

    fetchReports();
  }, [refreshReports]);

  const totalReports = reports.length;
  const refreshDashboardReports = () => {
    setRefreshReports((prev) => prev + 1);
  };

  const pendingReports = reports.filter(
    (report) => report.status === "Pending",
  ).length;

  const wasteCategories = new Set(
    reports.map((report) => report.wasteType).filter(Boolean),
  ).size;

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Report Waste", icon: Upload },
    { name: "My Reports", icon: FileText },
    { name: "Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      {/* Sidebar */}
      <aside className="w-full bg-white border-r border-slate-200 md:w-64 md:min-h-screen">
        <div className="p-6 flex items-center gap-3">
          <div className="bg-green-100 p-2 rounded-xl">
            <Leaf className="text-green-700" size={27} />
          </div>
          <div>
            <h1 className="font-bold text-lg text-slate-800">WasteAware</h1>
            <p className="text-xs text-slate-500">Smart Waste Management</p>
          </div>
        </div>

        <nav className="px-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                onClick={() => setActivePage(item.name)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
                  activePage === item.name
                    ? "bg-green-50 text-green-700"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Icon size={19} />
                {item.name}
              </button>
            );
          })}
        </nav>

        <div className="m-4 mt-10 p-4 bg-green-50 rounded-2xl">
          <Recycle className="text-green-700 mb-3" size={28} />
          <h3 className="font-semibold text-green-900">Make a difference</h3>
          <p className="text-xs text-green-800 mt-1">
            Every responsible waste report helps build a cleaner community.
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 px-5 md:px-8 py-5 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-slate-800">{activePage}</h2>
            <p className="text-sm text-slate-500 mt-1">
              Waste to Awareness Platform
            </p>
          </div>

          <button className="p-3 rounded-xl bg-slate-50 text-slate-600">
            <Bell size={20} />
          </button>
        </header>

        {/* Dashboard */}
        <div className="p-5 md:p-8">
          {activePage === "Report Waste" ? (
            <ReportWaste onReportCreated={refreshDashboardReports} />
          ) : activePage === "My Reports" ? (
            <MyReports />
          ) : (
            <>
              <div className="bg-gradient-to-r from-green-800 to-emerald-600 rounded-3xl p-8 md:p-10 text-white shadow-lg">
                <p className="text-green-100 text-sm font-semibold tracking-widest">
                  WASTE TO AWARENESS
                </p>

                <h2 className="text-3xl md:text-4xl font-bold mt-4 max-w-xl">
                  Building a Cleaner and Greener Community
                </h2>

                <p className="text-green-100 mt-4 max-w-xl leading-relaxed">
                  Use artificial intelligence to identify waste, report
                  locations and support responsible waste management.
                </p>

                <button
                  onClick={() => setActivePage("Report Waste")}
                  className="mt-7 bg-white text-green-800 px-6 py-3 rounded-xl font-semibold hover:bg-green-50 transition"
                >
                  + Submit Waste Report
                </button>
              </div>

              {/* Statistics */}
              <div className="mt-9 mb-4">
                <h3 className="text-xl font-bold text-slate-800">Overview</h3>
                <p className="text-sm text-slate-500 mt-1">
                  Your waste reporting activity at a glance
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 mt-8">
                <div className="bg-white p-6 rounded-2xl border border-slate-200">
                  <div className="flex justify-between">
                    <p className="text-sm text-slate-500">Total Reports</p>
                    <FileText className="text-blue-600" />
                  </div>
                  <h3 className="text-3xl font-bold mt-4">{totalReports}</h3>
                  <p className="text-xs text-slate-400 mt-2">
                    Reports submitted
                  </p>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200">
                  <div className="flex justify-between">
                    <p className="text-sm text-slate-500">Pending Reports</p>
                    <Activity className="text-orange-500" />
                  </div>
                  <h3 className="text-3xl font-bold mt-4">{pendingReports}</h3>
                  <p className="text-xs text-slate-400 mt-2">Awaiting review</p>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200">
                  <div className="flex justify-between">
                    <p className="text-sm text-slate-500">Community Impact</p>
                    <Leaf className="text-green-600" />
                  </div>
                  <h3 className="text-3xl font-bold mt-4">{wasteCategories}</h3>
                  <p className="text-xs text-slate-400 mt-2">
                    Different waste categories identified
                  </p>
                </div>
              </div>
              <div className="mt-8">
                <WasteCategoryChart reports={reports} />
              </div>

              <div className="mt-9">
                <div className="flex justify-between items-center mb-5">
                  <div>
                    <h3 className="text-xl font-bold text-slate-800">
                      Recent Reports
                    </h3>
                    <p className="text-sm text-slate-500 mt-1">
                      Latest waste reports submitted
                    </p>
                  </div>

                  <button
                    onClick={() => setActivePage("My Reports")}
                    className="text-green-700 font-semibold text-sm hover:underline"
                  >
                    View All →
                  </button>
                </div>

                <div className="space-y-3">
                  {reports.slice(0, 3).map((report) => (
                    <div
                      key={report.reportId}
                      className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <h4 className="font-semibold text-slate-800">
                          {report.wasteType}
                        </h4>
                        <p className="text-sm text-slate-500 mt-1">
                          {report.location}
                        </p>
                      </div>

                      <span className="text-xs bg-orange-50 text-orange-700 px-3 py-2 rounded-full w-fit">
                        {report.status}
                      </span>
                    </div>
                  ))}

                  {reports.length === 0 && (
                    <p className="bg-white border rounded-xl p-5 text-slate-500">
                      No reports submitted yet.
                    </p>
                  )}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="mt-8">
                <h3 className="text-lg font-bold text-slate-800 mb-4">
                  Quick Actions
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <button
                    onClick={() => setActivePage("Report Waste")}
                    className="text-left bg-white p-6 rounded-2xl border border-slate-200 hover:border-green-400 transition"
                  >
                    <Upload className="text-green-700 mb-4" size={27} />
                    <h4 className="font-semibold text-slate-800">
                      Upload Waste Image
                    </h4>
                    <p className="text-sm text-slate-500 mt-2">
                      Upload an image for AI-powered waste identification.
                    </p>
                  </button>

                  <div className="bg-white p-6 rounded-2xl border border-slate-200">
                    <MapPin className="text-blue-600 mb-4" size={27} />
                    <h4 className="font-semibold text-slate-800">
                      Report Location
                    </h4>
                    <p className="text-sm text-slate-500 mt-2">
                      Add the location where waste has been identified.
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
