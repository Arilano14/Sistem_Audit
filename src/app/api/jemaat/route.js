import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || "";
    const sektor = searchParams.get("sektor") || "";
    const sort = searchParams.get("sort") || "nama:asc";

    const offset = (page - 1) * limit;
    const [sortField, sortDirection] = sort.split(":");

    // Build WHERE clauses
    const whereConditions = [];
    const values = [];
    let valueIndex = 1;

    if (search) {
      whereConditions.push(`LOWER(nama) LIKE LOWER($${valueIndex})`);
      values.push(`%${search}%`);
      valueIndex++;
    }

    if (sektor) {
      whereConditions.push(`sektor = $${valueIndex}`);
      values.push(parseInt(sektor));
      valueIndex++;
    }

    const whereClause =
      whereConditions.length > 0
        ? `WHERE ${whereConditions.join(" AND ")}`
        : "";

    // Validate sort field
    const allowedSortFields = [
      "nama",
      "sektor",
      "kategori",
      "umur",
      "created_at",
    ];
    const validSortField = allowedSortFields.includes(sortField)
      ? sortField
      : "nama";
    const validSortDirection = sortDirection === "desc" ? "DESC" : "ASC";

    // Get total count
    const countQuery = `SELECT COUNT(*) as total FROM jemaat ${whereClause}`;
    const countResult = await sql(countQuery, values);
    const total = parseInt(countResult[0].total);
    const totalPages = Math.ceil(total / limit);

    // Get members
    const membersQuery = `
      SELECT * FROM jemaat 
      ${whereClause}
      ORDER BY ${validSortField} ${validSortDirection}
      LIMIT $${valueIndex} OFFSET $${valueIndex + 1}
    `;

    const members = await sql(membersQuery, [...values, limit, offset]);

    return Response.json({
      members,
      totalPages,
      currentPage: page,
      total,
    });
  } catch (error) {
    console.error("Get jemaat error:", error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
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
    } = body;

    // Validation
    if (!sektor || !nama || !kategori) {
      return Response.json(
        {
          error: "Sektor, nama, and kategori are required",
        },
        { status: 400 },
      );
    }

    if (sektor < 1 || sektor > 7) {
      return Response.json(
        {
          error: "Sektor must be between 1 and 7",
        },
        { status: 400 },
      );
    }

    const validKategori = ["KAKR", "PERMATA", "MAMRE", "MORIA", "SAITUN"];
    if (!validKategori.includes(kategori)) {
      return Response.json(
        {
          error: "Invalid kategori",
        },
        { status: 400 },
      );
    }

    // Ensure only one status is true for sidi and domisili
    const sidiStatus = sdh_sidi
      ? { sdh_sidi: true, blm_sidi: false }
      : { sdh_sidi: false, blm_sidi: true };

    const domisiliStatus = kbb
      ? { kbb: true, luar_kbb: false }
      : { kbb: false, luar_kbb: true };

    const member = await sql`
      INSERT INTO jemaat (
        sektor, nama, tgl_lahir, bln_lahir, thn_lahir, umur, kategori,
        sdh_sidi, blm_sidi, kbb, luar_kbb, alamat_luar_kbb
      ) VALUES (
        ${sektor}, ${nama}, ${tgl_lahir || null}, ${bln_lahir || null}, 
        ${thn_lahir || null}, ${umur || null}, ${kategori},
        ${sidiStatus.sdh_sidi}, ${sidiStatus.blm_sidi},
        ${domisiliStatus.kbb}, ${domisiliStatus.luar_kbb},
        ${alamat_luar_kbb || null}
      )
      RETURNING *
    `;

    return Response.json({ member: member[0] }, { status: 201 });
  } catch (error) {
    console.error("Create jemaat error:", error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
