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
        CASE 
          WHEN umur IS NULL THEN 'Unknown'
          WHEN umur <= 12 THEN '0-12'
          WHEN umur <= 18 THEN '13-18'
          WHEN umur <= 40 THEN '19-40'
          WHEN umur <= 60 THEN '41-60'
          ELSE '60+'
        END as age_group,
        COUNT(*) as count
      FROM jemaat
      GROUP BY 
        CASE 
          WHEN umur IS NULL THEN 'Unknown'
          WHEN umur <= 12 THEN '0-12'
          WHEN umur <= 18 THEN '13-18'
          WHEN umur <= 40 THEN '19-40'
          WHEN umur <= 60 THEN '41-60'
          ELSE '60+'
        END
      ORDER BY 
        CASE 
          WHEN umur IS NULL THEN 6
          WHEN umur <= 12 THEN 1
          WHEN umur <= 18 THEN 2
          WHEN umur <= 40 THEN 3
          WHEN umur <= 60 THEN 4
          ELSE 5
        END
    `;

    const data = results.map((row) => ({
      group: row.age_group,
      count: parseInt(row.count),
    }));

    return Response.json({ data });
  } catch (error) {
    console.error("Get umur groups stats error:", error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
