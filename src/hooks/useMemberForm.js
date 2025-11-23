import { useState, useEffect } from "react";

export function useMemberForm(initialData = null) {
  const [formData, setFormData] = useState({
    sektor: "",
    nama: "",
    tgl_lahir: "",
    bln_lahir: "",
    thn_lahir: "",
    umur: "",
    kategori: "",
    sdh_sidi: false,
    blm_sidi: false,
    kbb: false,
    luar_kbb: false,
    alamat_luar_kbb: "",
  });

  // Auto-calculate age when year of birth changes
  useEffect(() => {
    if (formData.thn_lahir) {
      const currentYear = new Date().getFullYear();
      const age = currentYear - parseInt(formData.thn_lahir);
      setFormData((prev) => ({ ...prev, umur: age.toString() }));
    }
  }, [formData.thn_lahir]);

  // Load initial data if editing
  useEffect(() => {
    if (initialData) {
      setFormData({
        sektor: initialData.sektor,
        nama: initialData.nama,
        tgl_lahir: initialData.tgl_lahir || "",
        bln_lahir: initialData.bln_lahir || "",
        thn_lahir: initialData.thn_lahir || "",
        umur: initialData.umur || "",
        kategori: initialData.kategori,
        sdh_sidi: initialData.sdh_sidi,
        blm_sidi: initialData.blm_sidi,
        kbb: initialData.kbb,
        luar_kbb: initialData.luar_kbb,
        alamat_luar_kbb: initialData.alamat_luar_kbb || "",
      });
    }
  }, [initialData]);

  const resetForm = () => {
    setFormData({
      sektor: "",
      nama: "",
      tgl_lahir: "",
      bln_lahir: "",
      thn_lahir: "",
      umur: "",
      kategori: "",
      sdh_sidi: false,
      blm_sidi: false,
      kbb: false,
      luar_kbb: false,
      alamat_luar_kbb: "",
    });
  };

  return { formData, setFormData, resetForm };
}
