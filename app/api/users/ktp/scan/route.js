import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

const PYTHON_API_URL = process.env.NEXT_PUBLIC_API_URL_PYTHON;
const PythonAxios = axios.create({ baseURL: PYTHON_API_URL });

export async function POST(request) {
    try {
        const formData = await request.formData();

        // Kondisi 1: Menangani permintaan scan OCR KTP
        // Logika ini lebih andal karena secara spesifik memeriksa field 'ktp_image'.
        if (formData.has('ktp_image')) {
            const ktpImage = formData.get('ktp_image');

            if (!ktpImage) {
                return NextResponse.json(
                    { success: false, message: 'File KTP tidak ditemukan' },
                    { status: 400 }
                );
            }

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

        return NextResponse.json(
            { success: false, message: 'Field ktp_image tidak ditemukan' },
            { status: 400 }
        );

    } catch (error) {
        console.error('KTP Scanner Error:', error);
        return NextResponse.json(
            {
                success: false,
                message: error.message || 'Terjadi kesalahan saat memindai KTP'
            },
            { status: 500 }
        );
    }
}
