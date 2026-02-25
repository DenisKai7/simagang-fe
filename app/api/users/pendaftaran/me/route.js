import { NextResponse } from 'next/server';
import axios from 'axios';

const NEXTJS_API_URL = process.env.NEXT_PUBLIC_API_URL;
const NextjsAxios = axios.create({ baseURL: NEXTJS_API_URL });

export async function GET(request) {
    try {
        const token = request.headers.get('authorization');
        if (!token) {
            return NextResponse.json({ message: 'Authorization token is missing' }, { status: 401 });
        }

        const response = await NextjsAxios.get('/users/pendaftaran/me', {
            headers: { 'Authorization': token }
        });
        return NextResponse.json(response.data);
        
    } catch (error) {
        const status = error.response?.status || 500;
        const message = error.response?.data?.message || 'Gagal mengambil data pendaftaran';
        return NextResponse.json({ success: false, message }, { status });
    }
}
