import { NextResponse } from "next/server";
import { Axios } from "../../../../utils/axios";
import { isAxiosError } from "axios";
import { API_ENDPOINTS } from "../../../../api/api";

/**
 * Helper untuk mengambil token dari header Authorization.
 * @param {Request} request - Objek request dari Next.js.
 * @returns {string|null} Token Bearer atau null jika tidak ada.
 */
function getToken(request) {
    const authHeader = request.headers.get("Authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
        return authHeader.split(" ")[1];
    }
    return null;
}

export async function GET(request) {
    const token = getToken(request);
    if (!token) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);

    try {
        const response = await Axios.get(API_ENDPOINTS.USER.LOGBOOK.GET, {
            headers: {
                Authorization: `Bearer ${token}`
            },
            params: searchParams
        });

        return NextResponse.json(response.data, { status: response.status });
    } catch (error) {
        if (isAxiosError(error)) {
            return NextResponse.json(error.response?.data || { message: "An error occurred" }, { status: error.response?.status || 500 });
        }
        return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
    }
}

export async function POST(request) {
    const token = getToken(request);
    if (!token) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    let body;
    try {
        body = await request.json();
    } catch (error) {
        return NextResponse.json({ message: "Invalid JSON body or body is empty" }, { status: 400 });
    }

    if (!body || !Array.isArray(body.ids) || body.ids.length === 0) {
        return NextResponse.json({ message: "IDs array is required and cannot be empty" }, { status: 400 });
    }

    try {
        const response = await Axios.post(API_ENDPOINTS.USER.LOGBOOK.DELETE_MANY, body, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        return NextResponse.json(response.data, { status: response.status });
    } catch (error) {
        if (isAxiosError(error)) {
            return NextResponse.json(error.response?.data || { message: "An error occurred during bulk delete" }, { status: error.response?.status || 500 });
        }
        return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
    }
}
