import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

const NEXT_SECRET_KEY_REFRESH_TOKEN = new TextEncoder().encode(process.env.NEXT_SECRET_KEY_REFRESH_TOKEN);

export async function middleware(request) {
    const refreshToken = request.cookies.get("refreshToken")?.value;
    const { pathname } = request.nextUrl;

    if (!refreshToken && pathname !== "/auth/login" && pathname !== "/auth/register" && pathname !== "/") {
        return NextResponse.redirect(new URL("/auth/login", request.url));
    }

    if (refreshToken) {
        try {
            const { payload } = await jwtVerify(refreshToken, NEXT_SECRET_KEY_REFRESH_TOKEN);
            const userRole = payload.role;

            if (pathname === "/auth/login" || pathname === "/auth/register") {
                const dashboardUrl = userRole === "admin" ? "/admin/dashboard" : "/users/dashboard";
                return NextResponse.redirect(new URL(dashboardUrl, request.url));
            }

            if (pathname === "/") {
                const dashboardUrl = userRole === "admin" ? "/admin/dashboard" : "/users/dashboard";
                return NextResponse.redirect(new URL(dashboardUrl, request.url));
            }
        } catch (err) {
            console.error("Invalid refresh token:", err.message);
            const response = NextResponse.redirect(new URL("/auth/login", request.url));
            response.cookies.delete("refreshToken");
            return response;
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"]
};
