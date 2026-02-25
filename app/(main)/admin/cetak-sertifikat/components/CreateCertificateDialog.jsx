"use client";

import React, { useState, useEffect } from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { useAuth } from '../../../../../layout/context/AuthContext';
import jsPDF from 'jspdf';
import dynamic from 'next/dynamic';

const PDFViewer = dynamic(() => import("../../../Export/PDFViewer"), { ssr: false });

// --- KOMPONEN BARU: DIALOG PREVIEW PDF ---
const PreviewDialog = ({ visible, onHide, pdfBlob, onConfirm, loading }) => {
    const [previewUrl, setPreviewUrl] = useState('');

    useEffect(() => {
        if (pdfBlob) {
            const url = URL.createObjectURL(pdfBlob);
            setPreviewUrl(url);

            // Cleanup URL object ketika komponen di-unmount atau blob berubah
            return () => URL.revokeObjectURL(url);
        }
    }, [pdfBlob]);

    const footer = (
        <div>
            <Button label="Batal" icon="pi pi-times" onClick={onHide} className="p-button-text" />
            <Button label="Konfirmasi & Kirim" icon="pi pi-send" onClick={onConfirm} loading={loading} autoFocus />
        </div>
    );

    return (
        <Dialog header="Pratinjau Sertifikat" visible={visible} style={{ width: '80vw', height: '90vh' }} onHide={onHide} modal footer={footer}>
            {previewUrl && (
                <PDFViewer
                    pdfUrl={previewUrl}
                    fileName="Pratinjau Sertifikat.pdf"
                />
            )}
        </Dialog>
    );
};


// --- KOMPONEN UTAMA ---
const CreateCertificateDialog = ({ visible, onHide, activeTemplate, onSaveSuccess, showToast, users }) => {
    const { accessToken } = useAuth();
    const [selectedUser, setSelectedUser] = useState(null);
    const [loading, setLoading] = useState(false);
    const [userOptions, setUserOptions] = useState([]);

    // State baru untuk preview
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const [generatedPdfFile, setGeneratedPdfFile] = useState(null);
    const [generatedPdfBlob, setGeneratedPdfBlob] = useState(null);

    useEffect(() => {
        if (users && Array.isArray(users)) {
            setUserOptions(users.map(u => ({ label: u.name, value: u.id })));
        } else {
            setUserOptions([]);
        }
    }, [users]);

    const toDataURL = url => fetch(url)
        .then(response => response.blob())
        .then(blob => new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        }));

    // Langkah 1: Generate PDF dan buka preview
    const handleGeneratePreview = async () => {
        if (!selectedUser || !activeTemplate) {
            showToast('warn', 'Peringatan', 'Silakan pilih pengguna dan pastikan template aktif telah diatur.');
            return;
        }
        setLoading(true);

        const user = users.find(u => u.id === selectedUser);

        try {
            const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

            const bgDataUrl = await toDataURL(activeTemplate.background_image_url);
            doc.addImage(bgDataUrl, 'PNG', 0, 0, 297, 210);

            const logoDataUrl = await toDataURL(activeTemplate.company_logo_url);
            doc.addImage(logoDataUrl, 'PNG', 138.5, 20, 20, 20);

            doc.setFont('Helvetica', 'normal');
            doc.setTextColor('#333333');
            doc.setFontSize(14);
            doc.text(activeTemplate.company_name, 148.5, 45, { align: 'center' });
            doc.setFontSize(12);
            doc.text('SERTIFIKAT PENYELESAIAN', 148.5, 65, { align: 'center' });
            doc.setFontSize(10);
            const certificateNumber = `${activeTemplate.certificate_prefix}${String(activeTemplate.current_sequence + 1)}`;
            doc.text(`No: ${certificateNumber}`, 148.5, 72, { align: 'center' });
            doc.setFontSize(16);
            doc.text('Diberikan Kepada:', 148.5, 85, { align: 'center' });
            doc.setFont('Helvetica', 'bold');
            doc.setFontSize(32);
            doc.text(user.name, 148.5, 105, { align: 'center' });
            doc.setFont('Helvetica', 'normal');
            doc.setFontSize(12);
            doc.text(activeTemplate.description, 148.5, 118, { align: 'center' });
            doc.setFontSize(12);
            doc.text(activeTemplate.company_name, 230, 160, { align: 'center' });
            doc.setLineWidth(0.5);
            doc.line(200, 180, 260, 180);
            doc.setFont('Helvetica', 'bold');
            doc.text(activeTemplate.leader_name, 230, 185, { align: 'center' });
            doc.setFont('Helvetica', 'normal');
            doc.text('Direktur Utama', 230, 190, { align: 'center' });
            const formattedDate = new Date().toLocaleDateString('id-ID', {
                day: 'numeric', month: 'long', year: 'numeric'
            });
            doc.setFontSize(12);
            doc.text(`Diterbitkan pada: ${formattedDate}`, 65, 185, { align: 'center' });

            const pdfBlob = doc.output('blob');
            const pdfFile = new File([pdfBlob], `sertifikat-${user.id}.pdf`, { type: 'application/pdf' });

            setGeneratedPdfBlob(pdfBlob);
            setGeneratedPdfFile(pdfFile);
            setIsPreviewOpen(true);

        } catch (error) {
            showToast('error', 'Kesalahan', error.message || 'Terjadi kesalahan saat pembuatan PDF.');
        } finally {
            setLoading(false);
        }
    };

    // Langkah 2: Konfirmasi dan kirim ke backend
    const handleConfirmAndSubmit = async () => {
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('user_id', selectedUser);
            formData.append('certificate', generatedPdfFile);

            const res = await fetch('/api/admin/sertifikat', {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${accessToken}` },
                body: formData
            });

            const result = await res.json();
            if (!res.ok) throw new Error(result.message);

            showToast('success', 'Berhasil', 'Sertifikat berhasil dibuat dan disimpan.');
            onSaveSuccess();
            setIsPreviewOpen(false); // Tutup dialog preview
            onHide(); // Tutup dialog utama
        } catch (error) {
            showToast('error', 'Kesalahan', error.message || 'Terjadi kesalahan saat pengiriman.');
        } finally {
            setLoading(false);
        }
    };


    const dialogFooter = (
        <>
            <Button label="Batal" icon="pi pi-times" onClick={onHide} className="p-button-text" />
            <Button label="Generate & Preview" icon="pi pi-eye" onClick={handleGeneratePreview} loading={loading} />
        </>
    );

    return (
        <>
            <Dialog header="Buat Sertifikat Baru" visible={visible} style={{ width: '450px' }} modal footer={dialogFooter} onHide={onHide}>
                <div className="p-fluid">
                    <div className="field">
                        <label htmlFor="user">Pilih Pengguna</label>
                        <Dropdown
                            id="user"
                            value={selectedUser}
                            options={userOptions}
                            onChange={(e) => setSelectedUser(e.value)}
                            placeholder="Pilih pengguna yang telah lulus magang"
                            filter
                        />
                        <small className="p-error">Hanya pengguna dengan status magang lulus yang ditampilkan.</small>
                    </div>
                </div>
            </Dialog>

            <PreviewDialog
                visible={isPreviewOpen}
                onHide={() => setIsPreviewOpen(false)}
                pdfBlob={generatedPdfBlob}
                onConfirm={handleConfirmAndSubmit}
                loading={loading}
            />
        </>
    );
};

export default CreateCertificateDialog;
