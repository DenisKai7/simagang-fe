import { NextResponse } from "next/server";
import axios from "axios";

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const nama = searchParams.get("nama") || "";
  const bentuk = searchParams.get("bentuk_pendidikan") || "";

  const apiUrl = `https://sekolah.devapi.id/sekolah?nama=${encodeURIComponent(
    nama
  )}${bentuk ? `&bentuk_pendidikan=${encodeURIComponent(bentuk)}` : ""}`;

  try {
    const res = await axios.get(apiUrl);
    return NextResponse.json(res.data, { status: 200 });
  } catch (err) {
    console.error("Error fetching sekolah:", err.message);
    return NextResponse.json(
      { error: "Gagal fetch data sekolah" },
      { status: 500 }
    );
  }
}
