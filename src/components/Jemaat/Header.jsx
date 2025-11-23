import { Menu, Bell, Search } from "lucide-react";

export function Header({ user, searchTerm, onSearchChange, onMenuClick }) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-6 px-6 md:pl-72 h-16 border-b border-gray-200 bg-white">
      {/* Mobile menu button */}
      <button onClick={onMenuClick} className="md:hidden">
        <Menu className="h-6 w-6 text-gray-600" />
      </button>

      {/* Search bar */}
      <div className="flex-1 max-w-md">
        <div className="relative">
          <input
            type="text"
            placeholder="Search members..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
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
  );
}
