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

        const response = await Axios.get(API_ENDPOINTS.USER.CERTIFICATE_CONFIG.GET_ACTIVE, {
            headers: { Authorization: `Bearer ${token}` }
        });

        return NextResponse.json(response.data);
    } catch (err) {
        if (isAxiosError(err) && err.response) {
            return NextResponse.json(err.response.data, { status: err.response.status });
        }
        console.error("[CERTIFICATE_CONFIG_API_ERROR]:", err);
        return NextResponse.json({ success: false, message: "Gagal mengambil konfigurasi sertifikat" }, { status: 500 });
    }
};
