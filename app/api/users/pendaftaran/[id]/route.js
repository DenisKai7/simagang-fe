import { NextResponse } from "next/server";
import { Axios } from "../../../../utils/axios";
import { isAxiosError } from "axios";
import { API_ENDPOINTS } from "../../../../api/api";

export async function DELETE(request, { params }) {
    try {
        const token = request.headers.get('authorization');
        if (!token) {
            return NextResponse.json({ message: 'Authorization token is missing' }, { status: 401 });
        }

        const { id } = await params;

        const response = await Axios.delete(API_ENDPOINTS.USER.PENDAFTARAN.DELETE(id), {
            headers: {
                'Authorization': token
            }
        });

        return NextResponse.json(response.data);

    } catch (error) {
        const status = error.response?.status || 500;
        const message = error.response?.data?.message || 'Gagal menghapus pendaftaran';
        return NextResponse.json({ success: false, message }, { status });
    }
}
