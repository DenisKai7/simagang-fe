import { NextResponse } from 'next/server';
import { isAxiosError } from 'axios';
import { Axios } from '../../../../utils/axios';
import { API_ENDPOINTS } from '../../../api';

export async function DELETE(request, { params }) {
    try {
        // Ambil token dari header
        const authHeader = request.headers.get('authorization');
        const token = authHeader?.split(' ')[1];

        if (!token) {
            return NextResponse.json({ message: "Unauthorized: No token provided" }, { status: 401 });
        }

        // Ambil id dari params
        const { id } = params;

        if (!id) {
            return NextResponse.json({ message: "ID is required" }, { status: 400 });
        }

        // Panggil backend untuk hapus data
        const response = await Axios.delete(API_ENDPOINTS.ADMIN.KTP.DELETE(id), {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        return NextResponse.json(response.data);
    } catch (err) {
        if (isAxiosError(err) && err.response) {
            return NextResponse.json(err.response.data, { status: err.response.status });
        }
        console.error(`[API_ADMIN_KTP_DELETE]`, err);
        return NextResponse.json({ message: "Gagal menghapus data KTP." }, { status: 500 });
    }
}
