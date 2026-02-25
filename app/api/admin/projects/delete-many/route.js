import { Axios } from "../../../../utils/axios"; // Sesuaikan path jika perlu
import { API_ENDPOINTS } from "../../../../api/api"; // Sesuaikan path jika perlu
import { NextResponse } from "next/server";
import { isAxiosError } from "axios";

export const POST = async (request) => {
    // Mengambil token dari Authorization header
    const authHeader = request.headers.get("authorization");
    const token = authHeader?.split(" ")[1];

    if (!token) {
        return NextResponse.json({ message: "Unauthorized: No token provided" }, { status: 401 });
    }

    try {
        // Mengharapkan body berisi array of IDs: { ids: ["id1", "id2", ...] }
        const { ids } = await request.json();

        // Validasi sederhana untuk memastikan 'ids' adalah array dan tidak kosong
        if (!Array.isArray(ids) || ids.length === 0) {
            return NextResponse.json({ message: "Bad Request: 'ids' must be a non-empty array" }, { status: 400 });
        }

        const response = await Axios.post(
            API_ENDPOINTS.ADMIN.PROJECTS.DELETE_MANY,
            { ids }, // Kirim array ids di dalam body request
            {
                headers: { Authorization: `Bearer ${token}` }
            }
        );

        return NextResponse.json(response.data);
    } catch (err) {
        if (isAxiosError(err) && err.response) {
            return NextResponse.json(err.response.data, { status: err.response.status });
        }
        console.error(`[API_ADMIN_PROJECTS_DELETE_MANY]`, err);
        return NextResponse.json({ message: "Gagal menghapus beberapa user." }, { status: 500 });
    }
};
