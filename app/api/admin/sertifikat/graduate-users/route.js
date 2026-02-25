import { Axios } from "../../../../utils/axios";
import { API_ENDPOINTS } from "../../../../api/api";
import { NextResponse } from "next/server";
import { isAxiosError } from "axios";

export const GET = async (request) => {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.split(' ')[1];

    if (!token) {
        return NextResponse.json({ message: "Unauthorized: No token provided" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = searchParams.get('page') || 1;
    const limit = searchParams.get('limit') || 10;
    const search = searchParams.get('search') || '';

    try {
        const response = await Axios.get(API_ENDPOINTS.ADMIN.SERTIFIKAT.GRADUATED_USERS, {
            headers: { Authorization: `Bearer ${token}` },
            params: { page, limit, search }
        });
        return NextResponse.json(response.data);
    } catch (err) {
        if (isAxiosError(err) && err.response) {
            return NextResponse.json(err.response.data, { status: err.response.status });
        }
        console.error(`[API_ADMIN.SERTIFIKAT.GRADUATED_USERS]`, err);
        return NextResponse.json({ message: "Failed to retrieve graduated users." }, { status: 500 });
    }
};