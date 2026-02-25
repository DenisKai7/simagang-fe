import { NextResponse } from 'next/server';
import { isAxiosError } from 'axios';
import { Axios } from '../../../../utils/axios'; // Sesuaikan path jika perlu
import { API_ENDPOINTS } from '../../../api'; // Sesuaikan path jika perlu

export async function POST(request) {
    try {
        // 1. Ekstrak token dari header otorisasi
        const authHeader = request.headers.get('authorization');
        const token = authHeader?.split(' ')[1];

        if (!token) {
            return NextResponse.json({ message: "Unauthorized: No token provided" }, { status: 401 });
        }

        // 2. Ambil body dari request
        const body = await request.json();

        // 3. Panggil service backend dengan token dan body
        //    Menggunakan metode POST karena DELETE dengan body terkadang bermasalah.
        const response = await Axios.post(API_ENDPOINTS.ADMIN.KTP.DELETE_MANY, body, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        // 4. Teruskan respons yang berhasil dari service
        return NextResponse.json(response.data);

    } catch (err) {
        // 5. Tangani galat dari Axios
        if (isAxiosError(err) && err.response) {
            return NextResponse.json(err.response.data, { status: err.response.status });
        }

        // 6. Tangani galat umum lainnya
        console.error(`[API_ADMIN_KTP_DELETE_MANY]`, err);
        return NextResponse.json({ message: "Gagal menghapus data KTP." }, { status: 500 });
    }
}

