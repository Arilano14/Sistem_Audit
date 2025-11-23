import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get summary by sector and category
    const sectorStats = await sql`
      SELECT 
        sektor,
        kategori,
        COUNT(*) as count,
        SUM(CASE WHEN kbb = true THEN 1 ELSE 0 END) as kbb,
        SUM(CASE WHEN luar_kbb = true THEN 1 ELSE 0 END) as luar_kbb
      FROM jemaat
      GROUP BY sektor, kategori
      ORDER BY sektor
    `;

    // Get overall totals by category
    const categoryTotals = await sql`
      SELECT 
        kategori,
        COUNT(*) as count
      FROM jemaat
      GROUP BY kategori
    `;

    // Get overall summary
    const summary = await sql`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN kbb = true THEN 1 ELSE 0 END) as kbb,
        SUM(CASE WHEN luar_kbb = true THEN 1 ELSE 0 END) as luar_kbb
      FROM jemaat
    `;

    // Process sector data
    const sectors = {};
    sectorStats.forEach((row) => {
      if (!sectors[row.sektor]) {
        sectors[row.sektor] = {
          sektor: row.sektor,
          KAKR: 0,
          PERMATA: 0,
          MAMRE: 0,
          MORIA: 0,
          SAITUN: 0,
          kbb: 0,
          luar_kbb: 0,
          total: 0,
        };
      }

      sectors[row.sektor][row.kategori] = parseInt(row.count);
      sectors[row.sektor].kbb += parseInt(row.kbb);
      sectors[row.sektor].luar_kbb += parseInt(row.luar_kbb);
      sectors[row.sektor].total += parseInt(row.count);
    });

    // Convert to array and fill missing sectors
    const sectorsArray = [];
    for (let i = 1; i <= 7; i++) {
      sectorsArray.push(
        sectors[i] || {
          sektor: i,
          KAKR: 0,
          PERMATA: 0,
          MAMRE: 0,
          MORIA: 0,
          SAITUN: 0,
          kbb: 0,
          luar_kbb: 0,
          total: 0,
        },
      );
    }

    // Process category totals
    const totals = {
      KAKR: 0,
      PERMATA: 0,
      MAMRE: 0,
      MORIA: 0,
      SAITUN: 0,
    };

    categoryTotals.forEach((row) => {
      totals[row.kategori] = parseInt(row.count);
    });

    const result = {
      sectors: sectorsArray,
      totals,
      summary: {
        total: parseInt(summary[0]?.total || 0),
        kbb: parseInt(summary[0]?.kbb || 0),
        luar_kbb: parseInt(summary[0]?.luar_kbb || 0),
      },
    };

    return Response.json(result);
  } catch (error) {
    console.error("Dashboard stats error:", error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
