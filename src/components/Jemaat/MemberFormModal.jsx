import { X } from "lucide-react";

export function MemberFormModal({
  isOpen,
  editingMember,
  formData,
  setFormData,
  onSubmit,
  onClose,
}) {
  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-screen overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold">
              {editingMember ? "Edit Member" : "Add New Member"}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Sektor *
                </label>
                <select
                  value={formData.sektor}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      sektor: e.target.value,
                    }))
                  }
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-0 focus:border-blue-500"
                >
                  <option value="">Select Sektor</option>
                  {[1, 2, 3, 4, 5, 6, 7].map((s) => (
                    <option key={s} value={s}>
                      Sektor {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nama *
                </label>
                <input
                  type="text"
                  value={formData.nama}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      nama: e.target.value,
                    }))
                  }
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-0 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Kategori *
                </label>
                <select
                  value={formData.kategori}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      kategori: e.target.value,
                    }))
                  }
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-0 focus:border-blue-500"
                >
                  <option value="">Select Kategori</option>
                  <option value="KAKR">KAKR</option>
                  <option value="PERMATA">PERMATA</option>
                  <option value="MAMRE">MAMRE</option>
                  <option value="MORIA">MORIA</option>
                  <option value="SAITUN">SAITUN</option>
                </select>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tanggal
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={formData.tgl_lahir}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        tgl_lahir: e.target.value,
                      }))
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-0 focus:border-blue-500"
                    placeholder="DD"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Bulan
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    value={formData.bln_lahir}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        bln_lahir: e.target.value,
                      }))
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-0 focus:border-blue-500"
                    placeholder="MM"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tahun
                  </label>
                  <input
                    type="number"
                    min="1900"
                    max="2024"
                    value={formData.thn_lahir}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        thn_lahir: e.target.value,
                      }))
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-0 focus:border-blue-500"
                    placeholder="YYYY"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Umur
                </label>
                <input
                  type="number"
                  value={formData.umur}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      umur: e.target.value,
                    }))
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-0 focus:border-blue-500"
                  readOnly
                />
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status Sidi *
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="sidi"
                      checked={formData.sdh_sidi}
                      onChange={() =>
                        setFormData((prev) => ({
                          ...prev,
                          sdh_sidi: true,
                          blm_sidi: false,
                        }))
                      }
                      className="mr-2"
                    />
                    Sudah Sidi
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="sidi"
                      checked={formData.blm_sidi}
                      onChange={() =>
                        setFormData((prev) => ({
                          ...prev,
                          sdh_sidi: false,
                          blm_sidi: true,
                        }))
                      }
                      className="mr-2"
                    />
                    Belum Sidi
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Domisili *
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="domisili"
                      checked={formData.kbb}
                      onChange={() =>
                        setFormData((prev) => ({
                          ...prev,
                          kbb: true,
                          luar_kbb: false,
                          alamat_luar_kbb: "",
                        }))
                      }
                      className="mr-2"
                    />
                    KBB
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="domisili"
                      checked={formData.luar_kbb}
                      onChange={() =>
                        setFormData((prev) => ({
                          ...prev,
                          kbb: false,
                          luar_kbb: true,
                        }))
                      }
                      className="mr-2"
                    />
                    Luar KBB
                  </label>
                </div>
              </div>

              {formData.luar_kbb && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Alamat Luar KBB
                  </label>
                  <textarea
                    value={formData.alamat_luar_kbb}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        alamat_luar_kbb: e.target.value,
                      }))
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-0 focus:border-blue-500"
                    rows={3}
                  />
                </div>
              )}
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
              >
                {editingMember ? "Update" : "Save"}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg text-sm font-medium hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
