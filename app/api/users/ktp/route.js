import { NextResponse } from "next/server";
import { Axios } from "../../../utils/axios";
import { isAxiosError } from "axios";
import { API_ENDPOINTS } from "../../../api/api";

export async function POST(request) {
    try {
        const token = request.headers.get('authorization');
        if (!token) {
            return NextResponse.json({ message: 'Authorization token is missing' }, { status: 401 });
        }

        const ktpData = await request.json();

        const response = await Axios.post(API_ENDPOINTS.USER.KTP.CREATE, ktpData, {
            headers: {
                'Authorization': token,
                'Content-Type': 'application/json'
            }
        });

        return NextResponse.json(response.data);

    } catch (error) {
        const status = error.response?.status || 500;
        const message = `${error.response?.data?.message} ${error.response?.data?.details}` || 'Gagal menyimpan data KTP';
        return NextResponse.json({ success: false, message }, { status });
    }
}

export async function GET(request) {
    try {
        const token = request.headers.get('authorization');
        if (!token) {
            return NextResponse.json({ message: 'Authorization token is missing' }, { status: 401 });
        }
        const response = await Axios.get(API_ENDPOINTS.USER.KTP.GET, {
            headers: {
                'Authorization': token,
                'Content-Type': 'application/json'
            }
        });
        return NextResponse.json(response.data);
    } catch (error) {
        const status = error.response?.status || 500;
        const message = `${error.response?.data?.message} ${error.response?.data?.details}` || 'Gagal mengambil data KTP';
        return NextResponse.json({ success: false, message }, { status });
    }
}
