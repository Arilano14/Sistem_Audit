import { Upload, Plus } from "lucide-react";

export function PageHeader({ onAddMember, onImport }) {
  return (
    <div className="px-6 md:px-8 pt-2 flex items-center justify-between">
      <h1 className="text-3xl font-semibold text-gray-700">Data Jemaat</h1>
      <div className="flex gap-3">
        <button
          onClick={onImport}
          className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors flex items-center gap-2"
        >
          <Upload className="h-4 w-4" />
          Import Excel
        </button>
        <button
          onClick={onAddMember}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Add Member
        </button>
      </div>
    </div>
  );
}
