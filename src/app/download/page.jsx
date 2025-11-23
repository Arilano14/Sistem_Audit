import { useState } from "react";
import useUser from "@/utils/useUser";
import {
  Home,
  Users,
  Calendar,
  BarChart3,
  Download as DownloadIcon,
  Menu,
  Bell,
  Search,
  ChevronRight,
  FileSpreadsheet,
  Filter,
} from "lucide-react";

export default function Download() {
  const { data: user, loading } = useUser();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [filters, setFilters] = useState({
    sektor: "",
    kategori: "",
    domisili: "",
  });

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

  const handleDownload = async () => {
    try {
      setDownloading(true);

      // Build query parameters for filters
      const params = new URLSearchParams();
      if (filters.sektor) params.append("sektor", filters.sektor);
      if (filters.kategori) params.append("kategori", filters.kategori);
      if (filters.domisili) params.append("domisili", filters.domisili);

      const url = `/api/export/jemaat.xlsx?${params.toString()}`;

      // Create a temporary link and trigger download
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("Download failed");
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;

      // Generate filename with current date
      const date = new Date().toISOString().split("T")[0];
      let filename = `data_jemaat_${date}`;

      if (filters.sektor) filename += `_sektor${filters.sektor}`;
      if (filters.kategori) filename += `_${filters.kategori}`;
      if (filters.domisili) filename += `_${filters.domisili}`;

      link.download = `${filename}.xlsx`;
      document.body.appendChild(link);
      link.click();

      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error("Download error:", error);
      alert("Failed to download file. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  const menuItems = [
    { icon: Home, label: "Dashboard", href: "/" },
    { icon: Users, label: "Data Jemaat", href: "/jemaat" },
    { icon: Calendar, label: "Kalender", href: "/calendar" },
    { icon: BarChart3, label: "Statistik", href: "/statistics" },
    { icon: DownloadIcon, label: "Download", href: "/download", active: true },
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
        <nav className="px-6 md:px-8 pt-6 text-xs text-gray-400 space-x-2 flex items-center">
          <span>Dashboard</span>
          <ChevronRight className="h-3 w-3" />
          <span className="text-gray-500">Download Data</span>
        </nav>

        {/* Page heading */}
        <div className="px-6 md:px-8 pt-2">
          <h1 className="text-3xl font-semibold text-gray-700">
            Download Data
          </h1>
        </div>

        {/* Download content */}
        <section className="px-6 md:px-8 pt-8 pb-8">
          <div className="max-w-2xl">
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-start gap-4 mb-6">
                <div className="p-3 bg-green-100 rounded-lg">
                  <FileSpreadsheet className="h-8 w-8 text-green-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-800 mb-2">
                    Export Data Jemaat
                  </h2>
                  <p className="text-gray-600">
                    Download data jemaat dalam format Excel (.xlsx) dengan
                    pilihan filter untuk menyesuaikan data yang dibutuhkan.
                  </p>
                </div>
              </div>

              {/* Filter Options */}
              <div className="space-y-4 mb-6">
                <div className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
                  <Filter className="h-4 w-4" />
                  Filter Options (Optional)
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Sektor
                    </label>
                    <select
                      value={filters.sektor}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          sektor: e.target.value,
                        }))
                      }
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-0 focus:border-blue-500"
                    >
                      <option value="">Semua Sektor</option>
                      {[1, 2, 3, 4, 5, 6, 7].map((s) => (
                        <option key={s} value={s}>
                          Sektor {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Kategori
                    </label>
                    <select
                      value={filters.kategori}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          kategori: e.target.value,
                        }))
                      }
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-0 focus:border-blue-500"
                    >
                      <option value="">Semua Kategori</option>
                      <option value="KAKR">KAKR</option>
                      <option value="PERMATA">PERMATA</option>
                      <option value="MAMRE">MAMRE</option>
                      <option value="MORIA">MORIA</option>
                      <option value="SAITUN">SAITUN</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Domisili
                    </label>
                    <select
                      value={filters.domisili}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          domisili: e.target.value,
                        }))
                      }
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-0 focus:border-blue-500"
                    >
                      <option value="">Semua Domisili</option>
                      <option value="kbb">KBB</option>
                      <option value="luar_kbb">Luar KBB</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Download Button */}
              <div className="border-t border-gray-200 pt-6">
                <button
                  onClick={handleDownload}
                  disabled={downloading}
                  className="bg-green-600 text-white px-6 py-3 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  {downloading ? (
                    <>
                      <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                      Downloading...
                    </>
                  ) : (
                    <>
                      <DownloadIcon className="h-4 w-4" />
                      Download Excel File
                    </>
                  )}
                </button>
              </div>

              {/* File Info */}
              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-medium text-blue-900 mb-2">
                  File Information:
                </h4>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• Format: Microsoft Excel (.xlsx)</li>
                  <li>
                    • Columns: ID, Sektor, Nama, Tanggal Lahir, Umur, Kategori,
                    Status Sidi, Domisili, Alamat
                  </li>
                  <li>• Data includes: Created and Updated timestamps</li>
                  <li>• File size: Varies based on data amount and filters</li>
                </ul>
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
