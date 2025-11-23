import { SortAsc, SortDesc, Edit, Trash2 } from "lucide-react";

export function MembersTable({
  members,
  loading,
  selectedMembers,
  onSelectAll,
  onSelectMember,
  sortField,
  sortDirection,
  onSort,
  onEdit,
  onDelete,
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">
                <input
                  type="checkbox"
                  onChange={(e) => onSelectAll(e.target.checked)}
                  checked={
                    selectedMembers.length === members.length &&
                    members.length > 0
                  }
                />
              </th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">
                <button
                  onClick={() => onSort("nama")}
                  className="flex items-center gap-1 hover:text-gray-900"
                >
                  Nama
                  {sortField === "nama" &&
                    (sortDirection === "asc" ? (
                      <SortAsc className="h-3 w-3" />
                    ) : (
                      <SortDesc className="h-3 w-3" />
                    ))}
                </button>
              </th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">
                <button
                  onClick={() => onSort("sektor")}
                  className="flex items-center gap-1 hover:text-gray-900"
                >
                  Sektor
                  {sortField === "sektor" &&
                    (sortDirection === "asc" ? (
                      <SortAsc className="h-3 w-3" />
                    ) : (
                      <SortDesc className="h-3 w-3" />
                    ))}
                </button>
              </th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">
                Kategori
              </th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">
                Tanggal Lahir
              </th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">
                Umur
              </th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">
                Status Sidi
              </th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">
                Domisili
              </th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [...Array(5)].map((_, i) => (
                <tr key={i} className="border-b border-gray-100">
                  <td colSpan="9" className="px-4 py-4">
                    <div className="animate-pulse flex space-x-4">
                      <div className="h-4 bg-gray-200 rounded flex-1"></div>
                    </div>
                  </td>
                </tr>
              ))
            ) : members.length === 0 ? (
              <tr>
                <td colSpan="9" className="px-4 py-8 text-center text-gray-500">
                  No members found
                </td>
              </tr>
            ) : (
              members.map((member, index) => (
                <tr
                  key={member.id}
                  className={`border-b border-gray-100 ${
                    index % 2 === 0 ? "bg-white" : "bg-gray-50"
                  } hover:bg-blue-50`}
                >
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedMembers.includes(member.id)}
                      onChange={(e) =>
                        onSelectMember(member.id, e.target.checked)
                      }
                    />
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900">
                    {member.nama}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {member.sektor}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {member.kategori}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {member.tgl_lahir && member.bln_lahir && member.thn_lahir
                      ? `${member.tgl_lahir}/${member.bln_lahir}/${member.thn_lahir}`
                      : "-"}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {member.umur || "-"}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        member.sdh_sidi
                          ? "bg-green-100 text-green-800"
                          : "bg-orange-100 text-orange-800"
                      }`}
                    >
                      {member.sdh_sidi ? "Sudah Sidi" : "Belum Sidi"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        member.kbb
                          ? "bg-blue-100 text-blue-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {member.kbb ? "KBB" : "Luar KBB"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => onEdit(member)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => onDelete(member.id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
