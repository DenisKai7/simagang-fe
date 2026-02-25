import { Axios } from "../../../../utils/axios";
import { API_ENDPOINTS } from "../../../api";
import { NextResponse } from "next/server";
import { isAxiosError } from "axios";

export const POST = async (request) => {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.split(' ')[1];

    if (!token) {
        return NextResponse.json({ message: "Unauthorized: No token provided" }, { status: 401 });
    }

    try {
        const body = await request.json();
        const { ids } = body;

        if (!Array.isArray(ids) || ids.length === 0) {
            return NextResponse.json({ message: "Bad Request: 'ids' harus berupa array dan tidak boleh kosong." }, { status: 400 });
        }

        const isAnyItemInvalid = ids.some(item => !item.id || !item.status);
        if (isAnyItemInvalid) {
            return NextResponse.json({ message: "Bad Request: Setiap item dalam 'ids' harus memiliki properti 'id' dan 'status'." }, { status: 400 });
        }

        const response = await Axios.post(
            API_ENDPOINTS.ADMIN.LOGBOOK.VALIDATE_MANY,
            body,
            {
                headers: { Authorization: `Bearer ${token}` }
            }
        );

        return NextResponse.json(response.data);

    } catch (err) {
        if (isAxiosError(err) && err.response) {
            return NextResponse.json(err.response.data, { status: err.response.status });
        }

        console.error(`[API_ADMIN_LOGBOOK_VALIDATE_MANY]`, err);
        return NextResponse.json({ message: "Gagal memvalidasi beberapa logbook." }, { status: 500 });
    }
};
