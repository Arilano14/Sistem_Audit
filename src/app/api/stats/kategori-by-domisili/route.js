import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const results = await sql`
      SELECT 
        kategori,
        SUM(CASE WHEN kbb = true THEN 1 ELSE 0 END) as kbb,
        SUM(CASE WHEN luar_kbb = true THEN 1 ELSE 0 END) as luar_kbb
      FROM jemaat
      GROUP BY kategori
      ORDER BY kategori
    `;

    const data = results.map((row) => ({
      kategori: row.kategori,
      kbb: parseInt(row.kbb || 0),
      luar_kbb: parseInt(row.luar_kbb || 0),
    }));

    return Response.json({ data });
  } catch (error) {
    console.error("Get kategori by domisili stats error:", error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
