// File: app/api/admin/certificate-configs/delete-many/route.js

import { NextResponse } from "next/server";
import { Axios } from "../../../../utils/axios"; // Adjust path if needed
import { API_ENDPOINTS } from "../../../../api/api"; // Adjust path if needed
import { isAxiosError } from "axios";

export const POST = async (request) => {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.split(' ')[1];

    if (!token) {
        return NextResponse.json({ message: "Unauthorized: No token provided" }, { status: 401 });
    }

    try {
        const body = await request.json();

        const response = await Axios.post(API_ENDPOINTS.ADMIN.CERTIFICATE_CONFIGS.DELETE_MANY, body, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        return NextResponse.json(response.data);
    } catch (err) {
        if (isAxiosError(err) && err.response) {
            return NextResponse.json(err.response.data, { status: err.response.status });
        }
        console.error(`[API_CERT_CONFIG_DELETE_MANY]`, err);
        return NextResponse.json({ message: "Failed to delete templates." }, { status: 500 });
    }
};
