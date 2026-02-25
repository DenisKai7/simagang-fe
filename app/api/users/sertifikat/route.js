import { NextResponse } from "next/server";
import { Axios } from "../../../utils/axios";
import { API_ENDPOINTS } from "../../api";
import { isAxiosError } from "axios";

export const GET = async (request) => {
    try {
        const authHeader = request.headers.get('authorization');
        const token = authHeader?.split(' ')[1];

        if (!token) {
            return NextResponse.json({ success: false, message: "Unauthorized", data: null }, { status: 401 });
        }

        const response = await Axios.get(API_ENDPOINTS.USER.SERTIFIKAT.GET_MY_CERTIFICATE, {
            headers: { Authorization: `Bearer ${token}` }
        });

        return NextResponse.json(response.data);
    } catch (err) {
        if (isAxiosError(err) && err.response) {
            return NextResponse.json(err.response.data, { status: err.response.status });
        }
        console.error("[SERTIFIKAT_GET_API_ERROR]:", err);
        return NextResponse.json({ success: false, message: "Gagal mengambil data sertifikat" }, { status: 500 });
    }
};

export const POST = async (request) => {
    try {
        const authHeader = request.headers.get('authorization');
        const token = authHeader?.split(' ')[1];

        if (!token) {
            return NextResponse.json({ success: false, message: "Unauthorized", data: null }, { status: 401 });
        }

        const formData = await request.formData();

        const response = await Axios.post(API_ENDPOINTS.USER.SERTIFIKAT.CREATE, formData, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'multipart/form-data'
            }
        });

        return NextResponse.json(response.data);
    } catch (err) {
        if (isAxiosError(err) && err.response) {
            return NextResponse.json(err.response.data, { status: err.response.status });
        }
        console.error("[SERTIFIKAT_POST_API_ERROR]:", err);
        return NextResponse.json({ success: false, message: "Gagal membuat sertifikat" }, { status: 500 });
    }
};
