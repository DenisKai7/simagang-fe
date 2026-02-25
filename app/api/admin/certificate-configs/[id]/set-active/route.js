// File: app/api/admin/certificate-configs/[id]/set-active/route.js

import { NextResponse } from "next/server";
import { Axios } from "../../../../../utils/axios"; // Adjust path if needed
import { API_ENDPOINTS } from "../../../../../api/api"; // Adjust path if needed
import { isAxiosError } from "axios";


export const PATCH = async (request, context) => {
    const { id } = await context.params;
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.split(' ')[1];

    if (!token) {
        return NextResponse.json({ message: "Unauthorized: No token provided" }, { status: 401 });
    }

    try {
        const response = await Axios.patch(API_ENDPOINTS.ADMIN.CERTIFICATE_CONFIGS.SET_ACTIVE(id), {}, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return NextResponse.json(response.data);
    } catch (err) {
        if (isAxiosError(err) && err.response) {
            return NextResponse.json(err.response.data, { status: err.response.status });
        }
        console.error(`[API_CERT_CONFIG_SET_ACTIVE]`, err);
        return NextResponse.json({ message: `Failed to set template ${id} as active.` }, { status: 500 });
    }
};
