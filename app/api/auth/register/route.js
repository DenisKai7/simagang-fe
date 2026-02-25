import { Axios } from "../../../utils/axios"; 
import { API_ENDPOINTS } from "../../../api/api"; 
import { NextResponse } from "next/server";
import { isAxiosError } from "axios";

export async function POST(request) {
    try {
        const { name, email, password } = await request.json();

        const response = await Axios.post(API_ENDPOINTS.AUTH.REGISTER, { name, email, password });

        const responseData = response.data;

        if (responseData.success && responseData.data) {
            const { accessToken, refreshToken, user } = responseData.data;

            const nextResponse = NextResponse.json({
                success: true,
                message: "Registration successful",
                data: { accessToken, user }
            });

            nextResponse.cookies.set({
                name: "refreshToken",
                value: refreshToken,
                httpOnly: true,
                path: "/",
                maxAge: 60 * 60 * 24 * 7, 
                secure: process.env.NODE_ENV === "production",
                sameSite: "strict"
            });

            return nextResponse;
        }

        return NextResponse.json(responseData);
    } catch (err) {
        if (isAxiosError(err) && err.response) {
            return NextResponse.json(err.response.data, { status: err.response.status });
        }

        return NextResponse.json(
            {
                success: false,
                message: "Gagal terhubung ke server backend."
            },
            { status: 500 }
        );
    }
}
