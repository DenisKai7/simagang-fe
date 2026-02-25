import { NextResponse } from 'next/server';
import axios from 'axios';

const NEXTJS_API_URL = process.env.NEXT_PUBLIC_API_URL;
const PYTHON_API_URL = process.env.NEXT_PUBLIC_API_URL_PYTHON;

const NextjsAxios = axios.create({ baseURL: NEXTJS_API_URL });
const PythonAxios = axios.create({ baseURL: PYTHON_API_URL });

export async function POST(request) {
    const token = request.headers.get('authorization');
    const contentType = request.headers.get('content-type');

    try {
        const formData = await request.formData();

        // Kondisi 1: Menangani permintaan scan OCR KTP
        // Logika ini lebih andal karena secara spesifik memeriksa field 'ktp_image'.
        if (formData.has('ktp_image')) {
            const ktpImage = formData.get('ktp_image');
            const pythonFormData = new FormData();
            pythonFormData.append('file', ktpImage);

            // Tidak perlu meneruskan header auth ke layanan Python (asumsi)
            const response = await PythonAxios.post('/extract-ktp', pythonFormData, {
                headers: {
                    // Python backend (FastAPI/Flask) juga butuh content-type header
                    'Content-Type': `multipart/form-data; boundary=${pythonFormData._boundary}`,
                },
            });

            return NextResponse.json(response.data);
        }

        // Kondisi 2: Menangani pengiriman form pendaftaran
        // Jika bukan scan KTP, maka ini adalah submit form pendaftaran.
        if (!token) {
            return NextResponse.json({ message: 'Authorization token is missing' }, { status: 401 });
        }

        // --- INI BAGIAN PENTING YANG DIPERBAIKI ---
        // Teruskan header 'Content-Type' dari request asli ke server backend.
        // Ini memastikan server (dengan Multer) dapat mem-parsing FormData dengan benar.
        const response = await NextjsAxios.post('/users/pendaftaran', formData, {
            headers: {
                'Authorization': token,
                'Content-Type': contentType
            }
        });

        return NextResponse.json(response.data);

    } catch (error) {
        const status = error.response?.status || 500;
        const message = error.response?.data?.message || 'Terjadi kesalahan pada server';
        return NextResponse.json({ success: false, message }, { status });
    }
}
