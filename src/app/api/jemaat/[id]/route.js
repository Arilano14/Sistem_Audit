import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET(request, { params }) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;

    if (!id || isNaN(parseInt(id))) {
      return Response.json({ error: "Invalid member ID" }, { status: 400 });
    }

    const member = await sql`
      SELECT * FROM jemaat WHERE id = ${parseInt(id)} LIMIT 1
    `;

    if (member.length === 0) {
      return Response.json({ error: "Member not found" }, { status: 404 });
    }

    return Response.json({ member: member[0] });
  } catch (error) {
    console.error("Get member error:", error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;

    if (!id || isNaN(parseInt(id))) {
      return Response.json({ error: "Invalid member ID" }, { status: 400 });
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

    // Check if member exists
    const existingMember = await sql`
      SELECT * FROM jemaat WHERE id = ${parseInt(id)} LIMIT 1
    `;

    if (existingMember.length === 0) {
      return Response.json({ error: "Member not found" }, { status: 404 });
    }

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

    const updatedMember = await sql`
      UPDATE jemaat SET
        sektor = ${sektor},
        nama = ${nama},
        tgl_lahir = ${tgl_lahir || null},
        bln_lahir = ${bln_lahir || null},
        thn_lahir = ${thn_lahir || null},
        umur = ${umur || null},
        kategori = ${kategori},
        sdh_sidi = ${sidiStatus.sdh_sidi},
        blm_sidi = ${sidiStatus.blm_sidi},
        kbb = ${domisiliStatus.kbb},
        luar_kbb = ${domisiliStatus.luar_kbb},
        alamat_luar_kbb = ${alamat_luar_kbb || null}
      WHERE id = ${parseInt(id)}
      RETURNING *
    `;

    return Response.json({ member: updatedMember[0] });
  } catch (error) {
    console.error("Update member error:", error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;

    if (!id || isNaN(parseInt(id))) {
      return Response.json({ error: "Invalid member ID" }, { status: 400 });
    }

    // Check if member exists
    const existingMember = await sql`
      SELECT * FROM jemaat WHERE id = ${parseInt(id)} LIMIT 1
    `;

    if (existingMember.length === 0) {
      return Response.json({ error: "Member not found" }, { status: 404 });
    }

    await sql`
      DELETE FROM jemaat WHERE id = ${parseInt(id)}
    `;

    return Response.json({ message: "Member deleted successfully" });
  } catch (error) {
    console.error("Delete member error:", error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
