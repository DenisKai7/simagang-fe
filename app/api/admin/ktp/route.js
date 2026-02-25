import { NextResponse } from 'next/server';
import { isAxiosError } from 'axios';
import { Axios } from '../../../utils/axios';
import { API_ENDPOINTS } from '../../api';

export async function GET(request) {
    try {
        // 1. Ekstrak token dari header otorisasi
        const authHeader = request.headers.get('authorization');
        const token = authHeader?.split(' ')[1];

        if (!token) {
            return NextResponse.json({ message: "Unauthorized: No token provided" }, { status: 401 });
        }

        // 2. Ambil parameter query dari URL
        const { searchParams } = new URL(request.url);

        // 3. Panggil service backend dengan token dan parameter
        const response = await Axios.get(API_ENDPOINTS.ADMIN.KTP.ADMIN_KTP, {
            headers: {
                Authorization: `Bearer ${token}`
            },
            params: {
                page: searchParams.get('page') || '1',
                limit: searchParams.get('limit') || '10',
                search: searchParams.get('search') || ''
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
        console.error(`[API_ADMIN_KTP_GET]`, err);
        return NextResponse.json({ message: "Gagal mengambil data KTP." }, { status: 500 });
    }
}

