// api/institutions/delete-many/route.js
import { NextResponse } from "next/server";
import { Axios } from "../../../../utils/axios"; // Sesuaikan path jika perlu
import { API_ENDPOINTS } from "../../../api"; // Sesuaikan path jika perlu
import { isAxiosError } from "axios";

export const POST = async (request) => {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.split(' ')[1];

    if (!token) {
        return NextResponse.json({ message: "Unauthorized: No token provided" }, { status: 401 });
    }

    try {
        const body = await request.json();

        const response = await Axios.post(API_ENDPOINTS.ADMIN.INSTITUTIONS.DELETE_MANY, body, { // Diasumsikan endpoint DELETE_MANY
            headers: { Authorization: `Bearer ${token}` }
        });
        return NextResponse.json(response.data);
    } catch (err) {
        if (isAxiosError(err) && err.response) {
            return NextResponse.json(err.response.data, { status: err.response.status });
        }
        console.error(`[API_INSTITUTIONS_DELETE_MANY]`, err);
        return NextResponse.json({ message: "Gagal menghapus data institusi." }, { status: 500 });
    }
};
