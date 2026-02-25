import { NextResponse } from "next/server";
import axios from "axios";

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const nama = searchParams.get("nama") || "";

  if (!nama) {
    return NextResponse.json(
      { error: "Parameter 'nama' diperlukan" },
      { status: 400 }
    );
  }

  // DIUBAH: Menggunakan endpoint API dari ridwaanhall.com
  const apiUrl = `https://api-pddikti.ridwaanhall.com/search/pt/${encodeURIComponent(nama)}`;

  try {
    const response = await axios.get(apiUrl, {
        headers: {
            // User-Agent tetap disarankan untuk disertakan
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/98.0.4758.102 Safari/537.36'
        }
    });

    const result = response.data;
    let universities = [];

    // DIUBAH: API ini langsung mengembalikan array, bukan objek
    if (result && Array.isArray(result)) {
      universities = result.map(pt => ({
        // Sesuaikan dengan nama properti dari API baru
        nama_singkat: pt.nama_singkat,
        nama: pt.nama,
      }));
    }

    return NextResponse.json({ data: universities }, { status: 200 });

  } catch (err) {
    console.error("Error saat mengambil data dari API PDDIKTI:", err.message);
    return NextResponse.json(
      { error: "Gagal mengambil data perguruan tinggi" },
      { status: 500 }
    );
  }
}

