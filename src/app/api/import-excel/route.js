import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function POST(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!file) {
      return Response.json({ error: "No file provided" }, { status: 400 });
    }

    // Validate file type and size
    const allowedTypes = [
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // .xlsx
      "application/vnd.ms-excel", // .xls
      "text/csv", // .csv for testing
    ];

    if (!allowedTypes.includes(file.type)) {
      return Response.json(
        {
          error: "Invalid file type. Please upload .xlsx, .xls, or .csv file",
        },
        { status: 400 },
      );
    }

    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return Response.json(
        {
          error: "File too large. Maximum size is 10MB",
        },
        { status: 400 },
      );
    }

    // For now, we'll handle CSV files as a proof of concept
    // In a real implementation, you'd use a library like xlsx or exceljs to parse Excel files
    if (file.type === "text/csv") {
      const text = await file.text();
      const result = await processCSVData(text);
      return Response.json(result);
    } else {
      // For Excel files, we'll simulate the processing for now
      // In production, you would use xlsx or exceljs library here
      return Response.json({
        success: false,
        error:
          "Excel file processing not yet implemented. Please use CSV files for now.",
      });
    }
  } catch (error) {
    console.error("Import error:", error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

async function processCSVData(csvText) {
  const lines = csvText.split("\n").filter((line) => line.trim());

  if (lines.length === 0) {
    return { success: false, error: "Empty file" };
  }

  // Assuming first line is header
  const headers = lines[0].split(",").map((h) => h.trim().replace(/"/g, ""));
  const dataLines = lines.slice(1);

  let imported = 0;
  let failed = 0;
  const errors = [];

  for (let i = 0; i < dataLines.length; i++) {
    const rowIndex = i + 2; // +2 because we skip header and arrays are 0-indexed

    try {
      const values = dataLines[i]
        .split(",")
        .map((v) => v.trim().replace(/"/g, ""));
      const rowData = {};

      // Map CSV columns to database fields
      headers.forEach((header, idx) => {
        rowData[header.toLowerCase()] = values[idx] || "";
      });

      // Map common field variations
      const mappedData = mapExcelFields(rowData);

      if (!mappedData.nama || !mappedData.sektor || !mappedData.kategori) {
        errors.push({
          row: rowIndex,
          reason: "Missing required fields: nama, sektor, or kategori",
          rawRowData: rowData,
        });
        failed++;
        continue;
      }

      // Validate and insert
      await insertMember(mappedData);
      imported++;
    } catch (error) {
      console.error(`Error processing row ${rowIndex}:`, error);
      errors.push({
        row: rowIndex,
        reason: error.message,
        rawRowData: dataLines[i],
      });
      failed++;
    }
  }

  return {
    success: true,
    imported_count: imported,
    failed_count: failed,
    errors: errors.slice(0, 100), // Limit errors to first 100
  };
}

function mapExcelFields(rowData) {
  const mapped = {};

  // Map field variations (case-insensitive)
  const fieldMappings = {
    "gelar/penggelaren": "nama",
    gelar: "nama",
    penggelaren: "nama",
    nama: "nama",
    tgl: "tgl_lahir",
    tanggal: "tgl_lahir",
    tgl_lahir: "tgl_lahir",
    bln: "bln_lahir",
    bulan: "bln_lahir",
    bln_lahir: "bln_lahir",
    thn: "thn_lahir",
    tahun: "thn_lahir",
    thn_lahir: "thn_lahir",
    "umur (thn)": "umur",
    umur: "umur",
    sektor: "sektor",
  };

  // Map basic fields
  Object.keys(rowData).forEach((key) => {
    const normalizedKey = key.toLowerCase().trim();
    const mappedKey = fieldMappings[normalizedKey] || normalizedKey;
    mapped[mappedKey] = rowData[key];
  });

  // Determine kategori from boolean columns
  const kategoriFields = ["kakr", "permata", "mamre", "moria", "saitun"];
  for (const kategori of kategoriFields) {
    if (
      rowData[kategori] === "1" ||
      rowData[kategori]?.toLowerCase() === "true"
    ) {
      mapped.kategori = kategori.toUpperCase();
      break;
    }
  }

  // Determine sidi status
  if (rowData["sdh sidi"] === "1" || rowData["sdh_sidi"] === "1") {
    mapped.sdh_sidi = true;
    mapped.blm_sidi = false;
  } else {
    mapped.sdh_sidi = false;
    mapped.blm_sidi = true;
  }

  // Determine domisili
  if (rowData["kbb"] === "1") {
    mapped.kbb = true;
    mapped.luar_kbb = false;
  } else if (rowData["luar kbb"] === "1" || rowData["luar_kbb"] === "1") {
    mapped.kbb = false;
    mapped.luar_kbb = true;
    mapped.alamat_luar_kbb =
      rowData["alamat_luar_kbb"] || rowData["alamat"] || "";
  } else {
    // Default to KBB if not specified
    mapped.kbb = true;
    mapped.luar_kbb = false;
  }

  return mapped;
}

async function insertMember(data) {
  // Validate required fields
  if (!data.nama || !data.sektor || !data.kategori) {
    throw new Error("Missing required fields");
  }

  const sektor = parseInt(data.sektor);
  if (isNaN(sektor) || sektor < 1 || sektor > 7) {
    throw new Error("Invalid sektor");
  }

  const validKategori = ["KAKR", "PERMATA", "MAMRE", "MORIA", "SAITUN"];
  if (!validKategori.includes(data.kategori)) {
    throw new Error("Invalid kategori");
  }

  // Calculate age if year is provided but age is not
  let umur = data.umur ? parseInt(data.umur) : null;
  if (!umur && data.thn_lahir) {
    const currentYear = new Date().getFullYear();
    const birthYear = parseInt(data.thn_lahir);
    if (birthYear && birthYear > 1900 && birthYear <= currentYear) {
      umur = currentYear - birthYear;
    }
  }

  await sql`
    INSERT INTO jemaat (
      sektor, nama, tgl_lahir, bln_lahir, thn_lahir, umur, kategori,
      sdh_sidi, blm_sidi, kbb, luar_kbb, alamat_luar_kbb
    ) VALUES (
      ${sektor}, 
      ${data.nama}, 
      ${data.tgl_lahir ? parseInt(data.tgl_lahir) : null}, 
      ${data.bln_lahir ? parseInt(data.bln_lahir) : null}, 
      ${data.thn_lahir ? parseInt(data.thn_lahir) : null}, 
      ${umur}, 
      ${data.kategori},
      ${data.sdh_sidi || false}, 
      ${data.blm_sidi || true},
      ${data.kbb || true}, 
      ${data.luar_kbb || false},
      ${data.alamat_luar_kbb || null}
    )
  `;
}
