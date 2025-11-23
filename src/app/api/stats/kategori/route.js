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
        kategori as label,
        COUNT(*) as value
      FROM jemaat
      GROUP BY kategori
      ORDER BY kategori
    `;

    const data = results.map((row) => ({
      label: row.label,
      value: parseInt(row.value),
    }));

    return Response.json({ data });
  } catch (error) {
    console.error("Get kategori stats error:", error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
