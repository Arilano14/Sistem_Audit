import { useState, useEffect } from "react";
import useUser from "@/utils/useUser";
import {
  Home,
  Users,
  Calendar,
  BarChart3,
  Download,
  Menu,
  Bell,
  Search,
  ChevronRight,
} from "lucide-react";

export default function Dashboard() {
  const { data: user, loading } = useUser();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      setLoadingData(true);
      const response = await fetch("/api/dashboard/stats");
      if (response.ok) {
        const data = await response.json();
        setDashboardData(data);
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoadingData(false);
    }
  };

  // Redirect to login if not authenticated
  if (!loading && !user) {
    if (typeof window !== "undefined") {
      window.location.href = "/account/signin";
    }
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-lg text-gray-600">Loading...</div>
      </div>
    );
  }

  const menuItems = [
    { icon: Home, label: "Dashboard", href: "/", active: true },
    { icon: Users, label: "Data Jemaat", href: "/jemaat" },
    { icon: Calendar, label: "Kalender", href: "/calendar" },
    { icon: BarChart3, label: "Statistik", href: "/statistics" },
    { icon: Download, label: "Download", href: "/download" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 font-inter">
      {/* Fixed left sidebar (desktop) */}
      <aside className="hidden md:flex flex-col w-64 border-r border-gray-200 fixed left-0 top-0 h-full z-20 bg-white">
        <div className="p-6">
          <h1 className="text-xl font-bold text-gray-800">Sistem Jemaat</h1>
        </div>
        <nav className="flex-1 px-4">
          {menuItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg mb-2 text-sm font-medium transition-colors ${
                item.active
                  ? "bg-blue-50 text-blue-600"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </a>
          ))}
        </nav>
      </aside>

      {/* Top header bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-6 px-6 md:pl-72 h-16 border-b border-gray-200 bg-white">
        {/* Mobile menu button */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="md:hidden"
        >
          <Menu className="h-6 w-6 text-gray-600" />
        </button>

        {/* Search bar */}
        <div className="flex-1 max-w-md">
          <div className="relative">
            <input
              type="text"
              placeholder="Search members..."
              className="w-full pl-10 pr-3 py-2 text-sm rounded-lg border border-gray-200 focus:ring-0 focus:border-blue-500 focus:outline-none"
            />
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          </div>
        </div>

        {/* Right cluster */}
        <div className="flex items-center gap-4">
          <Bell className="h-5 w-5 text-gray-400 cursor-pointer" />
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center">
              <span className="text-white text-sm font-medium">
                {user?.name?.charAt(0) || user?.email?.charAt(0) || "U"}
              </span>
            </div>
            <span className="hidden sm:block text-sm text-gray-700">
              {user?.name || user?.email || "User"}
            </span>
            <a
              href="/account/logout"
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Logout
            </a>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="md:ml-64">
        {/* Breadcrumbs */}
        <nav className="px-6 md:px-8 pt-6 text-xs text-gray-400 space-x-2">
          <span>Dashboard</span>
        </nav>

        {/* Page heading */}
        <h1 className="px-6 md:px-8 pt-2 text-3xl font-semibold text-gray-700">
          Dashboard
        </h1>

        {/* Dashboard content */}
        <section className="px-6 md:px-8 pt-8 pb-8">
          {loadingData ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  className="bg-white border border-gray-200 rounded-lg p-6"
                >
                  <div className="animate-pulse">
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-8 bg-gray-200 rounded"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : dashboardData ? (
            <div className="space-y-8">
              <h2 className="text-lg font-semibold text-gray-800">
                Ringkasan Data Jemaat
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {dashboardData.sectors?.map((sector) => (
                  <div
                    key={sector.sektor}
                    className="bg-white border border-gray-200 rounded-lg p-6"
                  >
                    <h3 className="text-sm font-medium text-gray-700 mb-4">
                      Sektor {sector.sektor}
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">KAKR:</span>
                        <span className="font-medium">{sector.KAKR || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">PERMATA:</span>
                        <span className="font-medium">
                          {sector.PERMATA || 0}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">MAMRE:</span>
                        <span className="font-medium">{sector.MAMRE || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">MORIA:</span>
                        <span className="font-medium">{sector.MORIA || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">SAITUN:</span>
                        <span className="font-medium">
                          {sector.SAITUN || 0}
                        </span>
                      </div>
                      <hr className="my-2" />
                      <div className="flex justify-between">
                        <span className="text-gray-600">KBB:</span>
                        <span className="font-medium">{sector.kbb || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Luar KBB:</span>
                        <span className="font-medium">
                          {sector.luar_kbb || 0}
                        </span>
                      </div>
                      <hr className="my-2" />
                      <div className="flex justify-between font-semibold">
                        <span className="text-gray-800">Total:</span>
                        <span className="text-blue-600">
                          {sector.total || 0}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Overall summary */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  Total Keseluruhan
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {dashboardData.totals?.KAKR || 0}
                    </div>
                    <div className="text-sm text-gray-600">KAKR</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {dashboardData.totals?.PERMATA || 0}
                    </div>
                    <div className="text-sm text-gray-600">PERMATA</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">
                      {dashboardData.totals?.MAMRE || 0}
                    </div>
                    <div className="text-sm text-gray-600">MAMRE</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">
                      {dashboardData.totals?.MORIA || 0}
                    </div>
                    <div className="text-sm text-gray-600">MORIA</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-red-600">
                      {dashboardData.totals?.SAITUN || 0}
                    </div>
                    <div className="text-sm text-gray-600">SAITUN</div>
                  </div>
                </div>
                <hr className="my-4" />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-gray-800">
                      {dashboardData.summary?.total || 0}
                    </div>
                    <div className="text-sm text-gray-600">Total Jemaat</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-green-600">
                      {dashboardData.summary?.kbb || 0}
                    </div>
                    <div className="text-sm text-gray-600">KBB</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-orange-600">
                      {dashboardData.summary?.luar_kbb || 0}
                    </div>
                    <div className="text-sm text-gray-600">Luar KBB</div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-gray-200 rounded-lg p-8 text-center">
              <p className="text-gray-600">No data available</p>
            </div>
          )}
        </section>
      </main>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-40">
          <div
            className="absolute inset-0 bg-black/20"
            onClick={() => setSidebarOpen(false)}
          ></div>
          <aside className="absolute left-0 top-0 w-64 h-full bg-white border-r border-gray-200">
            <div className="p-6">
              <h1 className="text-xl font-bold text-gray-800">Sistem Jemaat</h1>
            </div>
            <nav className="px-4">
              {menuItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg mb-2 text-sm font-medium transition-colors ${
                    item.active
                      ? "bg-blue-50 text-blue-600"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  }`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <item.icon className="h-5 w-5" />
                  {item.label}
                </a>
              ))}
            </nav>
          </aside>
        </div>
      )}
    </div>
  );
}
