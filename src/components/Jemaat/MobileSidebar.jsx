import { Home, Users, Calendar, BarChart3, Download } from "lucide-react";

const menuItems = [
  { icon: Home, label: "Dashboard", href: "/" },
  { icon: Users, label: "Data Jemaat", href: "/jemaat", active: true },
  { icon: Calendar, label: "Kalender", href: "/calendar" },
  { icon: BarChart3, label: "Statistik", href: "/statistics" },
  { icon: Download, label: "Download", href: "/download" },
];

export function MobileSidebar({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="md:hidden fixed inset-0 z-40">
      <div className="absolute inset-0 bg-black/20" onClick={onClose}></div>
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
              onClick={onClose}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </a>
          ))}
        </nav>
      </aside>
    </div>
  );
}
