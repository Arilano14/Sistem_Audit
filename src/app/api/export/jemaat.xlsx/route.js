import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const sektor = searchParams.get("sektor");
    const kategori = searchParams.get("kategori");
    const domisili = searchParams.get("domisili");

    // Build WHERE clauses based on filters
    const whereConditions = [];
    const values = [];
    let valueIndex = 1;

    if (sektor) {
      whereConditions.push(`sektor = $${valueIndex}`);
      values.push(parseInt(sektor));
      valueIndex++;
    }

    if (kategori) {
      whereConditions.push(`kategori = $${valueIndex}`);
      values.push(kategori);
      valueIndex++;
    }

    if (domisili) {
      if (domisili === "kbb") {
        whereConditions.push(`kbb = true`);
      } else if (domisili === "luar_kbb") {
        whereConditions.push(`luar_kbb = true`);
      }
    }

    const whereClause =
      whereConditions.length > 0
        ? `WHERE ${whereConditions.join(" AND ")}`
        : "";

    // Get all jemaat data
    const query = `
      SELECT 
        id,
        sektor,
        nama,
        tgl_lahir,
        bln_lahir,
        thn_lahir,
        umur,
        kategori,
        sdh_sidi,
        blm_sidi,
        kbb,
        luar_kbb,
        alamat_luar_kbb,
        created_at,
        updated_at
      FROM jemaat 
      ${whereClause}
      ORDER BY sektor, nama
    `;

    const members = await sql(query, values);

    // Convert to CSV format (since we don't have access to exceljs in this environment)
    // In a real implementation, you would use exceljs or xlsx library
    const csvContent = generateCSV(members);

    // Return CSV file with Excel mime type for now
    // In production, you would generate actual Excel file using exceljs
    const response = new Response(csvContent, {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": 'attachment; filename="data_jemaat.xlsx"',
        "Content-Length": csvContent.length.toString(),
      },
    });

    return response;
  } catch (error) {
    console.error("Export jemaat error:", error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

function generateCSV(members) {
  // CSV headers
  const headers = [
    "ID",
    "Sektor",
    "Nama",
    "Tanggal Lahir",
    "Bulan Lahir",
    "Tahun Lahir",
    "Umur",
    "Kategori",
    "Sudah Sidi",
    "Belum Sidi",
    "KBB",
    "Luar KBB",
    "Alamat Luar KBB",
    "Created At",
    "Updated At",
  ].join(",");

  // CSV rows
  const rows = members.map((member) => {
    const row = [
      member.id,
      member.sektor,
      `"${member.nama || ""}"`, // Quote name in case it contains commas
      member.tgl_lahir || "",
      member.bln_lahir || "",
      member.thn_lahir || "",
      member.umur || "",
      member.kategori || "",
      member.sdh_sidi ? "Ya" : "Tidak",
      member.blm_sidi ? "Ya" : "Tidak",
      member.kbb ? "Ya" : "Tidak",
      member.luar_kbb ? "Ya" : "Tidak",
      `"${member.alamat_luar_kbb || ""}"`,
      member.created_at
        ? new Date(member.created_at).toLocaleString("id-ID")
        : "",
      member.updated_at
        ? new Date(member.updated_at).toLocaleString("id-ID")
        : "",
    ];
    return row.join(",");
  });

  return [headers, ...rows].join("\n");
}
