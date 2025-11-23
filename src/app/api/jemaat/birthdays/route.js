import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const month = searchParams.get("month");

    if (!month) {
      return Response.json(
        { error: "Month parameter is required" },
        { status: 400 },
      );
    }

    const monthNum = parseInt(month);
    if (isNaN(monthNum) || monthNum < 1 || monthNum > 12) {
      return Response.json(
        { error: "Invalid month. Must be between 1 and 12" },
        { status: 400 },
      );
    }

    const birthdays = await sql`
      SELECT 
        id,
        nama,
        tgl_lahir as tgl,
        bln_lahir as bln,
        thn_lahir as thn
      FROM jemaat 
      WHERE bln_lahir = ${monthNum}
        AND tgl_lahir IS NOT NULL 
        AND bln_lahir IS NOT NULL
      ORDER BY tgl_lahir ASC, nama ASC
    `;

    return Response.json({ birthdays });
  } catch (error) {
    console.error("Get birthdays error:", error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
