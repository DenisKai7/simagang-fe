// api/admin/sertifikat/route.js
import { Axios } from "../../../utils/axios";
import { API_ENDPOINTS } from "../../../api/api";
import { NextResponse } from "next/server";
import { isAxiosError } from "axios";

export const GET = async (request) => {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.split(' ')[1];

    if (!token) {
        return NextResponse.json({ message: "Unauthorized: No token provided" }, { status: 401 });
    }

    try {
        const response = await Axios.get(API_ENDPOINTS.ADMIN.SERTIFIKAT.GET_ALL, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return NextResponse.json(response.data);
    } catch (err) {
        if (isAxiosError(err) && err.response) {
            return NextResponse.json(err.response.data, { status: err.response.status });
        }
        console.error(`[API_ADMIN.SERTIFIKAT.GET_ALL]`, err);
        return NextResponse.json({ message: "Failed to retrieve certificate data." }, { status: 500 });
    }
};

export const POST = async (request) => {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.split(' ')[1];

    if (!token) {
        return NextResponse.json({ message: "Unauthorized: No token provided" }, { status: 401 });
    }

    try {
        const formData = await request.formData();
        const response = await Axios.post(API_ENDPOINTS.ADMIN.SERTIFIKAT.CREATE, formData, {
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "multipart/form-data"

            }
        });
        return NextResponse.json(response.data, { status: 201 });
    } catch (err) {
        if (isAxiosError(err) && err.response) {
            return NextResponse.json(err.response.data, { status: err.response.status });
        }
        console.error(`[API_ADMIN.SERTIFIKAT.CREATE]`, err);
        return NextResponse.json({ message: "Failed to create certificate." }, { status: 500 });
    }
};
