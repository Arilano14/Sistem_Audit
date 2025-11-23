export function SectorFilter({ value, onChange }) {
  return (
    <div className="flex flex-wrap items-center gap-4 mb-6">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-0 focus:border-blue-500"
      >
        <option value="">All Sectors</option>
        {[1, 2, 3, 4, 5, 6, 7].map((s) => (
          <option key={s} value={s}>
            Sektor {s}
          </option>
        ))}
      </select>
    </div>
  );
}
