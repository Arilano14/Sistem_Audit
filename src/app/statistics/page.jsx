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
  RefreshCw,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export default function Statistics() {
  const { data: user, loading } = useUser();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [statsData, setStatsData] = useState({
    kategori: [],
    domisili: {},
    kategoriByDomisili: [],
    umurGroups: [],
  });
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    if (user) {
      fetchAllStats();
    }
  }, [user]);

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

  const fetchAllStats = async () => {
    try {
      setLoadingStats(true);

      // Fetch all stats in parallel
      const [kategoriRes, domisiliRes, kategoriByDomisiliRes, umurRes] =
        await Promise.all([
          fetch("/api/stats/kategori"),
          fetch("/api/stats/domisili"),
          fetch("/api/stats/kategori-by-domisili"),
          fetch("/api/stats/umur-groups"),
        ]);

      const kategoriData = kategoriRes.ok
        ? await kategoriRes.json()
        : { data: [] };
      const domisiliData = domisiliRes.ok
        ? await domisiliRes.json()
        : { data: {} };
      const kategoriByDomisiliData = kategoriByDomisiliRes.ok
        ? await kategoriByDomisiliRes.json()
        : { data: [] };
      const umurData = umurRes.ok ? await umurRes.json() : { data: [] };

      setStatsData({
        kategori: kategoriData.data || [],
        domisili: domisiliData.data || {},
        kategoriByDomisili: kategoriByDomisiliData.data || [],
        umurGroups: umurData.data || [],
      });
    } catch (error) {
      console.error("Error fetching statistics:", error);
    } finally {
      setLoadingStats(false);
    }
  };

  const menuItems = [
    { icon: Home, label: "Dashboard", href: "/" },
    { icon: Users, label: "Data Jemaat", href: "/jemaat" },
    { icon: Calendar, label: "Kalender", href: "/calendar" },
    { icon: BarChart3, label: "Statistik", href: "/statistics", active: true },
    { icon: Download, label: "Download", href: "/download" },
  ];

  // Chart colors
  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884d8"];

  // Format data for charts
  const pieChartData = statsData.kategori.map((item, index) => ({
    name: item.label,
    value: item.value,
    fill: COLORS[index % COLORS.length],
  }));

  const domisiliChartData = [
    { name: "KBB", value: statsData.domisili.kbb || 0, fill: "#0088FE" },
    {
      name: "Luar KBB",
      value: statsData.domisili.luar_kbb || 0,
      fill: "#00C49F",
    },
  ];

  const kategoriDomisiliChartData = statsData.kategoriByDomisili.map(
    (item) => ({
      kategori: item.kategori,
      KBB: item.kbb,
      "Luar KBB": item.luar_kbb,
    }),
  );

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
          <button
            onClick={fetchAllStats}
            disabled={loadingStats}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50"
            title="Refresh Statistics"
          >
            <RefreshCw
              className={`h-5 w-5 text-gray-600 ${loadingStats ? "animate-spin" : ""}`}
            />
          </button>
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
        <nav className="px-6 md:px-8 pt-6 text-xs text-gray-400 space-x-2 flex items-center">
          <span>Dashboard</span>
          <ChevronRight className="h-3 w-3" />
          <span className="text-gray-500">Statistik Demografi</span>
        </nav>

        {/* Page heading */}
        <div className="px-6 md:px-8 pt-2">
          <h1 className="text-3xl font-semibold text-gray-700">
            Statistik Demografi
          </h1>
        </div>

        {/* Statistics content */}
        <section className="px-6 md:px-8 pt-8 pb-8">
          {loadingStats ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="bg-white border border-gray-200 rounded-lg p-6 h-96"
                >
                  <div className="animate-pulse">
                    <div className="h-4 bg-gray-200 rounded mb-4"></div>
                    <div className="h-64 bg-gray-200 rounded"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Pie Chart - Kategori */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">
                  Distribusi Kategori
                </h2>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) =>
                        `${name} ${(percent * 100).toFixed(0)}%`
                      }
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {pieChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Bar Chart - Domisili */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">
                  Distribusi Domisili
                </h2>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={domisiliChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#0088FE" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Line Chart - Kategori per Domisili */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">
                  Kategori per Domisili
                </h2>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={kategoriDomisiliChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="kategori" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="KBB" fill="#0088FE" />
                    <Bar dataKey="Luar KBB" fill="#00C49F" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Age Groups Chart */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">
                  Kelompok Umur
                </h2>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={statsData.umurGroups}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="group" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#FFBB28" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Summary Statistics */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {statsData.kategori.map((item, index) => (
              <div
                key={item.label}
                className="bg-white border border-gray-200 rounded-lg p-4"
              >
                <div className="text-center">
                  <div
                    className="text-2xl font-bold"
                    style={{ color: COLORS[index % COLORS.length] }}
                  >
                    {item.value}
                  </div>
                  <div className="text-sm text-gray-600">{item.label}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {statsData.domisili.kbb || 0}
                </div>
                <div className="text-sm text-gray-600">Total KBB</div>
              </div>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {statsData.domisili.luar_kbb || 0}
                </div>
                <div className="text-sm text-gray-600">Total Luar KBB</div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Mobile sidebar */}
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
