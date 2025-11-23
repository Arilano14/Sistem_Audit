import { ChevronRight } from "lucide-react";

export function Breadcrumbs() {
  return (
    <nav className="px-6 md:px-8 pt-6 text-xs text-gray-400 space-x-2 flex items-center">
      <span>Dashboard</span>
      <ChevronRight className="h-3 w-3" />
      <span className="text-gray-500">Data Jemaat</span>
    </nav>
  );
}
