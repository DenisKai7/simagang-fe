"use client";

import React, { useState, useEffect } from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { useAuth } from '../../../../../layout/context/AuthContext';
import jsPDF from 'jspdf';
import dynamic from 'next/dynamic';
import ConfirmationDialog from './ConfirmationDialog';

const PDFViewer = dynamic(() => import("../../../Export/PDFViewer"), { ssr: false });

// Preview Dialog Component
const PreviewDialog = ({ visible, onHide, pdfBlob, onConfirm, loading, user }) => {
    const [previewUrl, setPreviewUrl] = useState('');

    useEffect(() => {
        if (pdfBlob) {
            const url = URL.createObjectURL(pdfBlob);
            setPreviewUrl(url);

            return () => URL.revokeObjectURL(url);
        }
    }, [pdfBlob]);

    const footer = (
        <div>
            <Button label="Batal" icon="pi pi-times" onClick={onHide} className="p-button-text" />
            <Button label="Konfirmasi & Simpan" icon="pi pi-check" onClick={onConfirm} loading={loading} autoFocus />
        </div>
    );

    return (
        <Dialog
            header="Pratinjau Sertifikat Anda"
            visible={visible}
            style={{ width: '80vw', height: '90vh' }}
            onHide={onHide}
            modal
            footer={footer}        >
            {previewUrl && (
                <PDFViewer
                    pdfUrl={previewUrl}
                    fileName={`sertifikat-${user?.name || 'user'}.pdf`}
                />
            )}
        </Dialog>
    );
};

// Main Component
const GenerateCertificateDialog = ({ visible, onHide, activeTemplate, onSaveSuccess, showToast }) => {
    const { accessToken, user } = useAuth();
    const [loading, setLoading] = useState(false);

    // Dialog states
    const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const [generatedPdfFile, setGeneratedPdfFile] = useState(null);
    const [generatedPdfBlob, setGeneratedPdfBlob] = useState(null);

    const toDataURL = url => fetch(url)
        .then(response => response.blob())
        .then(blob => new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        }));    // Step 1: Open confirmation dialog
    const handleInitialGenerate = () => {
        if (!activeTemplate) {
            showToast('warn', 'Peringatan', 'Template sertifikat aktif tidak tersedia.');
            return;
        }
        setIsConfirmationOpen(true);
    };

    // Step 2: Generate PDF after confirmation
    const handleConfirmedGenerate = async () => {
        setIsConfirmationOpen(false);
        setLoading(true);

        try {
            // ...existing PDF generation code...
            const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

            // Add background image
            const bgDataUrl = await toDataURL(activeTemplate.background_image_url);
            doc.addImage(bgDataUrl, 'PNG', 0, 0, 297, 210);

            // Add company logo
            const logoDataUrl = await toDataURL(activeTemplate.company_logo_url);
            doc.addImage(logoDataUrl, 'PNG', 138.5, 20, 20, 20);

            // Add text content
            doc.setFont('Helvetica', 'normal');
            doc.setTextColor('#333333');

            // Company name
            doc.setFontSize(14);
            doc.text(activeTemplate.company_name, 148.5, 45, { align: 'center' });

            // Certificate title
            doc.setFontSize(12);
            doc.text('SERTIFIKAT PENYELESAIAN', 148.5, 65, { align: 'center' });

            // Certificate number
            doc.setFontSize(10);
            const certificateNumber = `${activeTemplate.certificate_prefix}${String(activeTemplate.current_sequence + 1)}`;
            doc.text(`No: ${certificateNumber}`, 148.5, 72, { align: 'center' });

            // "Diberikan Kepada"
            doc.setFontSize(16);
            doc.text('Diberikan Kepada:', 148.5, 85, { align: 'center' });

            // User name
            doc.setFont('Helvetica', 'bold');
            doc.setFontSize(32);
            doc.text(user.name, 148.5, 105, { align: 'center' });

            // Description
            doc.setFont('Helvetica', 'normal');
            doc.setFontSize(12);
            doc.text(activeTemplate.description, 148.5, 118, { align: 'center' });

            // Company name and signature section
            doc.setFontSize(12);
            doc.text(activeTemplate.company_name, 230, 160, { align: 'center' });

            // Signature line
            doc.setLineWidth(0.5);
            doc.line(200, 180, 260, 180);

            // Leader name
            doc.setFont('Helvetica', 'bold');
            doc.text(activeTemplate.leader_name, 230, 185, { align: 'center' });

            // Leader title
            doc.setFont('Helvetica', 'normal');
            doc.text('Direktur Utama', 230, 190, { align: 'center' });

            // Issue date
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

    // Step 2: Confirm and submit to backend
    const handleConfirmAndSubmit = async () => {
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('certificate', generatedPdfFile);

            const res = await fetch('/api/users/sertifikat', {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${accessToken}` },
                body: formData
            });

            const result = await res.json();
            if (!res.ok) throw new Error(result.message);

            showToast('success', 'Berhasil', 'Sertifikat Anda berhasil dibuat dan disimpan.');
            onSaveSuccess();
            setIsPreviewOpen(false);
            onHide();
        } catch (error) {
            showToast('error', 'Kesalahan', error.message || 'Terjadi kesalahan saat menyimpan sertifikat.');
        } finally {
            setLoading(false);
        }
    };

    const dialogFooter = (
        <>
            <Button label="Batal" icon="pi pi-times" onClick={onHide} className="p-button-text" />            <Button
                label="Generate & Preview"
                icon="pi pi-eye"
                onClick={handleInitialGenerate}
                loading={loading}
                disabled={!activeTemplate}
            />
        </>
    );

    return (
        <>
            <Dialog
                header="Buat Sertifikat Saya"
                visible={visible}
                style={{ width: '450px' }}
                modal
                footer={dialogFooter}
                onHide={onHide}
            >
                <div className="p-fluid">
                    <div className="mb-4">
                        <p><strong>Nama:</strong> {user?.name}</p>
                        <p><strong>Email:</strong> {user?.email}</p>
                    </div>

                    {activeTemplate ? (
                        <div className="p-3 bg-blue-50 border-round">
                            <h6 className="mt-0 mb-2">Template Aktif:</h6>
                            <p className="m-0 text-sm">{activeTemplate.config_name}</p>
                        </div>
                    ) : (
                        <div className="p-3 bg-red-50 border-round">
                            <p className="m-0 text-sm text-red-600">
                                Tidak ada template sertifikat yang aktif. Silakan hubungi administrator.
                            </p>
                        </div>
                    )}
                </div>
            </Dialog>

            <ConfirmationDialog
                visible={isConfirmationOpen}
                onHide={() => setIsConfirmationOpen(false)}
                user={user}
                onConfirm={handleConfirmedGenerate}
                loading={loading}
            />
            <PreviewDialog
                visible={isPreviewOpen}
                onHide={() => setIsPreviewOpen(false)}
                pdfBlob={generatedPdfBlob}
                onConfirm={handleConfirmAndSubmit}
                loading={loading}
                user={user}
            />
        </>
    );
};

export default GenerateCertificateDialog;
