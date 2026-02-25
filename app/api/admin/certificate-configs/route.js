// File: app/api/admin/certificate-configs/route.js

import { NextResponse } from "next/server";
import { Axios } from "../../../utils/axios"; // Adjust path if needed
import { API_ENDPOINTS } from "../../../api/api"; // Adjust path if needed
import { isAxiosError } from "axios";

export const GET = async (request) => {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.split(' ')[1];

    if (!token) {
        return NextResponse.json({ message: "Unauthorized: No token provided" }, { status: 401 });
    }

    try {
        const response = await Axios.get(API_ENDPOINTS.ADMIN.CERTIFICATE_CONFIGS.GET_ALL, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return NextResponse.json(response.data);
    } catch (err) {
        if (isAxiosError(err) && err.response) {
            return NextResponse.json(err.response.data, { status: err.response.status });
        }
        console.error(`[API_CERT_CONFIG_GET_ALL]`, err);
        return NextResponse.json({ message: "Failed to retrieve certificate templates." }, { status: 500 });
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

        const response = await Axios.post(API_ENDPOINTS.ADMIN.CERTIFICATE_CONFIGS.CREATE, formData, {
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
        console.error(`[API_CERT_CONFIG_CREATE]`, err);
        return NextResponse.json({ message: "Failed to create certificate template." }, { status: 500 });
    }
};
