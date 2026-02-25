// api/admin/pendaftaran/status-magang-many/route.js
import { Axios } from "../../../../utils/axios"; // Sesuaikan path jika perlu
import { API_ENDPOINTS } from "../../../api"; // Sesuaikan path jika perlu
import { NextResponse } from "next/server";
import { isAxiosError } from "axios";

export const POST = async (request) => {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.split(' ')[1];

    if (!token) {
        return NextResponse.json({ message: "Unauthorized: No token provided" }, { status: 401 });
    }

    try {
        // 1. Menerima body dari frontend. Strukturnya adalah: { ids: [ { id, status_magang }, ... ] }
        const body = await request.json();
        const { ids } = body; // <-- HANYA ambil 'ids' dari body

        // 2. Validasi input yang diterima. Pastikan 'ids' adalah array yang tidak kosong.
        if (!Array.isArray(ids) || ids.length === 0) {
            return NextResponse.json({ message: "Bad Request: 'ids' harus berupa array dan tidak boleh kosong." }, { status: 400 });
        }

        // (Opsional tapi direkomendasikan) Validasi setiap item dalam array
        const isAnyItemInvalid = ids.some(item => !item.id || !item.status_magang);
        if (isAnyItemInvalid) {
            return NextResponse.json({ message: "Bad Request: Setiap item dalam 'ids' harus memiliki 'id' dan 'status_magang'." }, { status: 400 });
        }

        // 3. Meneruskan body yang sudah benar ke API backend Anda.
        // Body yang diteruskan memiliki struktur { ids: [...] }, sesuai yang diterima dari frontend.
        const response = await Axios.post(
            API_ENDPOINTS.ADMIN.PENDAFTARAN.UPDATE_STATUS_MAGANG_MANY,
            body, // <-- 'body' sudah berisi { ids: [...] } yang siap dikirim
            {
                headers: { Authorization: `Bearer ${token}` }
            }
        );

        return NextResponse.json(response.data);

    } catch (err) {
        if (isAxiosError(err) && err.response) {
            return NextResponse.json(err.response.data, { status: err.response.status });
        }

        console.error(`[API_ADMIN_PENDAFTARAN_UPDATE_STATUS_MANY]`, err);
        return NextResponse.json({ message: "Gagal memperbarui status magang." }, { status: 500 });
    }
};
