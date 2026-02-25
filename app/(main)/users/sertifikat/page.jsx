"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Message } from 'primereact/message';
import { Skeleton } from 'primereact/skeleton';
import { Toast } from 'primereact/toast';
import { Dialog } from 'primereact/dialog';
import { useAuth } from '../../../../layout/context/AuthContext';
import GenerateCertificateDialog from './components/GenerateCertificateDialog';
import dynamic from 'next/dynamic';

const PDFViewer = dynamic(() => import("../../Export/PDFViewer"), { ssr: false });

const UserSertifikat = () => {
    const toast = useRef(null);
    const { accessToken } = useAuth();
    const [loading, setLoading] = useState(true);
    const [eligibilityData, setEligibilityData] = useState(null);
    const [activeTemplate, setActiveTemplate] = useState(null);
    const [showPreview, setShowPreview] = useState(false);
    const [showGenerateDialog, setShowGenerateDialog] = useState(false);

    const showToast = (severity, summary, detail) => {
        toast.current?.show({ severity, summary, detail, life: 3000 });
    };    const fetchEligibility = useCallback(async () => {
        if (!accessToken) return;
        setLoading(true);
        try {
            const [eligibilityRes, templatesRes] = await Promise.all([
                fetch('/api/users/sertifikat/eligibility-status', {
                    headers: { 'Authorization': `Bearer ${accessToken}` }
                }),
                fetch('/api/users/certificate-configs', {
                    headers: { 'Authorization': `Bearer ${accessToken}` }
                })
            ]);

            if (!eligibilityRes.ok) {
                const errorResult = await eligibilityRes.json();
                throw new Error(errorResult.message || 'Gagal memuat status kelayakan.');
            }

            const eligibilityResult = await eligibilityRes.json();
            setEligibilityData(eligibilityResult.data);            // Fetch active template for certificate generation
            if (templatesRes.ok) {
                const templatesResult = await templatesRes.json();
                setActiveTemplate(templatesResult.data);
            }

        } catch (error) {
            showToast('error', 'Error', error.message);
            setEligibilityData({ reason: error.message });
        } finally {
            setLoading(false);
        }
    }, [accessToken]);    useEffect(() => {
        fetchEligibility();
    }, [fetchEligibility]);

    const renderContent = () => {
        if (loading) {
            return <Skeleton width="100%" height="150px" />;
        }
        if (!eligibilityData) {
            return <Message severity="error" text="Tidak dapat memuat data sertifikat." />;
        }

        if (eligibilityData.hasCertificate) {
            const { file_url, issued_date, certificate_prefix, certificate_sequence } = eligibilityData.certificate;
            const formattedSequence = String(certificate_sequence);
            const fullCertificateNumber = `${certificate_prefix}${formattedSequence}`;

            return (
                <div>
                    <Message severity="success" text="Selamat! Sertifikat Anda sudah tersedia." className="mb-4" />
                    <div className="p-4 border-1 border-gray-200 border-round">
                        <p><strong>Nomor Sertifikat:</strong> {fullCertificateNumber}</p>
                        <p><strong>Tanggal Terbit:</strong> {new Date(issued_date).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}</p>                        <div className="mt-4 flex flex-wrap gap-2">
                            <Button label="Preview Sertifikat" icon="pi pi-eye" className="p-button-secondary" onClick={() => setShowPreview(true)} />
                            <Button label="Download PDF" icon="pi pi-download" onClick={() => window.open(file_url, '_blank')} />
                        </div>
                        <small className="text-color-secondary mt-3">
                            *Sertifikat Anda telah dibuat. Jika ada kesalahan, silakan hubungi admin untuk cetak ulang.
                        </small>
                    </div>
                </div>
            );
        }        if (eligibilityData.isEligibleToGenerate) {
            return (
            <div className="flex flex-column align-items-center text-center">
                {/* Menggunakan div agar bisa di-style terpisah */}
                <div className="mb-4 w-full">
                    <Message
                        severity="info"
                        text={eligibilityData.reason}
                        className="w-full justify-content-center"
                    />
                </div>

                <Button
                    label="Buat Sertifikat Saya"
                    icon="pi pi-file-check"
                    onClick={() => setShowGenerateDialog(true)}
                    disabled={!activeTemplate}
                    className="p-button-lg" // Membuat tombol sedikit lebih besar
                />

                <small className="text-color-secondary mt-3">
                    *Sertifikat hanya dapat dibuat satu kali.
                </small>
            </div>
            );
        }

        return <Message severity="warn" text={eligibilityData.reason} />;
    };

    return (
        <div className="grid">
            <Toast ref={toast} />
            <div className="col-12">
                <Card title="Sertifikat Magang" subTitle="Kelola dan unduh sertifikat magang Anda" className='shadow-2'>
                    {renderContent()}
                </Card>
            </div>            <Dialog
                header="Preview Sertifikat"
                visible={showPreview}
                style={{ width: '90vw', height: '90vh' }}
                onHide={() => setShowPreview(false)}
                maximizable
                modal
            >
                {eligibilityData?.certificate && (
                    <PDFViewer
                        pdfUrl={eligibilityData.certificate.file_url}
                        fileName="Sertifikat.pdf"
                    />
                )}
            </Dialog>

            <GenerateCertificateDialog
                visible={showGenerateDialog}
                onHide={() => setShowGenerateDialog(false)}
                activeTemplate={activeTemplate}
                onSaveSuccess={fetchEligibility}
                showToast={showToast}
            />
        </div>
    );
};

export default UserSertifikat;
