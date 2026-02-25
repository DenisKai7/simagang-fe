"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Toast } from 'primereact/toast';
import { ProgressSpinner } from 'primereact/progressspinner';
import KtpScannerModal from './components/KtpScannerModal.jsx';
import FilePreviewModal from './components/FilePreviewModal.jsx';
import KtpForm from './components/KtpForm.jsx';
import PendaftaranForm from './components/PendaftaranForm.jsx';
import { useAuth } from '../../../../layout/context/AuthContext';
import { useRouter } from 'next/navigation';

const UserPendaftaran = () => {
    const { accessToken, loading: authLoading } = useAuth();
    const router = useRouter();

    // Form states
    const [formData, setFormData] = useState({
        motivation_letter: '',
        start_date: null,
        end_date: null,
    });    const [personalData, setPersonalData] = useState({
        nik: '',
        nama: '',
        jenis_kelamin: '',
        tempat_tgl_lahir: '',
        alamat: '',
        rt_rw: '',
        desa: '',
        kecamatan: '',
        kabupaten: '',
        provinsi: '',
        agama: '',
        status_perkawinan: '',
        pekerjaan: '',
        kewarganegaraan: '',
    });// File states - combined into one object for easier management
    const [files, setFiles] = useState({
        ktpFile: null,
        proposalFile: null,
        cvFile: null,
        sertifikatFile: null
    });    // UI states
    const [loading, setLoading] = useState(true);
    const [isSubmittingPendaftaran, setIsSubmittingPendaftaran] = useState(false);
    const [pendaftaranData, setPendaftaranData] = useState(null);
    const [isProfileComplete, setIsProfileComplete] = useState(false);
    const [isKtpModalOpen, setIsKtpModalOpen] = useState(false);
    const [previewFile, setPreviewFile] = useState(null);
    const [isKtpComplete, setIsKtpComplete] = useState(false);
    const [ktpId, setKtpId] = useState(null);    const toast = useRef(null);

    const getAuthHeaders = useCallback(() => {
        if (!accessToken) return {};
        return { 'Authorization': `Bearer ${accessToken}` };
    }, [accessToken]);

    const formatPersonalData = (ktpSource) => {
        if (!ktpSource) return;
        const { nik, name, gender, address, birth_place, birth_date, rt_rw, kelurahan, kecamatan, city, province, religion, marital_status, occupation, citizenship } = ktpSource;
        const formattedDate = birth_date ? new Date(birth_date).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }) : '';
        const formattedTTL = `${birth_place || ''}, ${formattedDate}`.replace(/^, /, '');
        setPersonalData({
            nik: nik || '',
            nama: name || '',
            jenis_kelamin: gender === 'male' ? 'LAKI-LAKI' : 'PEREMPUAN',
            tempat_tgl_lahir: formattedTTL,
            alamat: address || '',
            rt_rw: rt_rw || '',
            desa: kelurahan || '',
            kecamatan: kecamatan || '',
            kabupaten: city || '',
            provinsi: province || '',
            agama: religion || '',
            status_perkawinan: marital_status || '',
            pekerjaan: occupation || '',
            kewarganegaraan: citizenship || '',
        });
        setIsKtpComplete(true);
    };

    const handlePersonalDataChange = (e) => {
        const { name, value } = e.target;
        setPersonalData(prevData => ({
            ...prevData,
            [name]: value
        }));
    };

    const handleFileChange = (fileType, file) => {
        setFiles(prevFiles => ({
            ...prevFiles,
            [fileType]: file
        }));
    };

    const checkStatus = useCallback(async () => {
        if (!accessToken) {
            setLoading(false);
            return;
        }
        try {
            setLoading(true);
            const response = await fetch('/api/users/pendaftaran/me', { headers: getAuthHeaders() });
            const result = await response.json();

            if (!response.ok && response.status !== 404) {
                throw new Error(result.message);
            }

            const { application, ktp, institution } = result.data || {};

            if (institution) {
                setIsProfileComplete(true);            if (ktp) {
                formatPersonalData(ktp);
                setKtpId(ktp.id);
            }
            } else {
                setIsProfileComplete(false);
            }

            if (application) {
                setPendaftaranData(application);
                setFormData({
                    motivation_letter: application.motivation_letter || '',
                    start_date: application.start_date ? new Date(application.start_date) : null,
                    end_date: application.end_date ? new Date(application.end_date) : null,
                });
            }

        } catch (error) {
            console.error("checkStatus failed:", error.message);
            toast.current.show({ severity: 'error', summary: 'Error', detail: 'Gagal memuat data pendaftaran.' });
        } finally {
            setLoading(false);
        }
    }, [accessToken, getAuthHeaders]);

    useEffect(() => {
        if (!authLoading) {
            checkStatus();
        }
    }, [checkStatus, authLoading]);    // Handle KTP Form Submit
    const handleKtpSubmit = (savedKtpData) => {
        formatPersonalData(savedKtpData);
        setIsKtpComplete(true);
        setKtpId(savedKtpData.id);
        checkStatus(); // Fetch ulang data setelah submit KTP
    };

    // Handle KTP Delete Success
    const handleKtpDeleteSuccess = () => {        setPersonalData({
            nik: '',
            nama: '',
            jenis_kelamin: '',
            tempat_tgl_lahir: '',
            alamat: '',
            rt_rw: '',
            desa: '',
            kecamatan: '',
            kabupaten: '',
            provinsi: '',
            agama: '',
            status_perkawinan: '',
            pekerjaan: '',
            kewarganegaraan: '',
        });
        setIsKtpComplete(false);
        setKtpId(null);
        setPendaftaranData(null);
        checkStatus(); // Fetch ulang data setelah hapus KTP
    };

    // Handle Final Pendaftaran Submit Success
    const handlePendaftaranSuccess = () => {
        checkStatus(); // Fetch ulang data setelah submit pendaftaran
    };    const handleKtpSave = (scanData) => {
        // Update personalData dengan semua data dari scanner
        setPersonalData(prevData => ({
            ...prevData,
            nik: scanData.nik || '',
            nama: scanData.nama || '',
            jenis_kelamin: scanData.jenis_kelamin || '',
            tempat_tgl_lahir: scanData.tempat_tgl_lahir || '',
            alamat: scanData.alamat || '',
            rt_rw: scanData.rt_rw || '',
            desa: scanData.desa || '',
            kecamatan: scanData.kecamatan || '',
            kabupaten: scanData.kabupaten || '',
            provinsi: scanData.provinsi || '',
            agama: scanData.agama || '',
            status_perkawinan: scanData.status_perkawinan || '',
            pekerjaan: scanData.pekerjaan || '',
            kewarganegaraan: scanData.kewarganegaraan || '',
        }));

        toast.current.show({
            severity: 'success',
            summary: 'Sukses',
            detail: 'Data KTP berhasil diisi dari scanner! Silakan periksa dan simpan.'
        });
    };

    const scanKtp = async (formData) => {
        const response = await fetch('/api/users/ktp/scan', {
            method: 'POST',
            body: formData,
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || `HTTP error! status: ${response.status}`);
        return result;
    };

    const renderContent = () => {
        if (loading) return <div className="text-center p-4"><ProgressSpinner /></div>;

        if (pendaftaranData?.status === 'approved') {
            return (
                <div className="text-center p-4">
                    <i className="pi pi-check-circle text-green-500 text-6xl mb-4"></i>
                    <h3>Pendaftaran Anda Telah Disetujui</h3>
                    <p>Selamat! Anda telah diterima untuk program magang. Informasi lebih lanjut akan disampaikan melalui email.</p>
                </div>
            );
        }

        if (!isProfileComplete) {
            return (
                <div className="text-center p-4">
                    <i className="pi pi-exclamation-triangle text-orange-500 text-6xl mb-4"></i>
                    <h3>Profil Institusi Belum Lengkap</h3>
                    <p className="mb-4">Anda harus melengkapi data Institusi di menu Profil Saya sebelum dapat melanjutkan pendaftaran.</p>
                    <Button label="Lengkapi Profil Saya" icon="pi pi-user" onClick={() => router.push('/users/profile')} />
                </div>
            );
        }

        let statusBanner = null;
        if (pendaftaranData?.status === 'pending') {
            statusBanner = (
                <div className="text-center p-4 mb-5 border-1 border-blue-200 bg-blue-50 text-blue-700 border-round">
                    <i className="pi pi-clock text-blue-500 text-5xl mb-3"></i>
                    <h3>Pendaftaran Anda Sedang Ditinjau</h3>
                    <p>Terima kasih telah mendaftar. Pendaftaran Anda sedang dalam proses peninjauan oleh admin. Anda dapat memperbarui data di bawah ini jika diperlukan.</p>
                </div>
            );
        } else if (pendaftaranData?.status === 'rejected') {
            statusBanner = (
                <div className="p-4 mb-5 border-1 border-red-200 bg-red-50 text-red-700 border-round">
                    <div className="text-center">
                        <i className="pi pi-times-circle text-red-500 text-5xl mb-3"></i>
                        <h3>Pendaftaran Anda Ditolak</h3>
                        <p>Mohon maaf, pendaftaran Anda belum dapat kami terima. Silakan periksa kembali data Anda di bawah ini dan ajukan ulang.</p>
                    </div>
                    {pendaftaranData.admin_notes && (
                        <div className="mt-4 p-3 border-1 border-red-300 bg-red-100 text-left border-round">
                            <p className="font-bold mb-2 text-red-800">Catatan dari Admin:</p>
                            <p className="m-0 text-red-800" style={{ whiteSpace: 'pre-wrap' }}>{pendaftaranData.admin_notes}</p>
                        </div>
                    )}
                </div>
            );
        }        return (
            <>
                {statusBanner}                {/* Data KTP Form */}
                <KtpForm
                    personalData={personalData}
                    onPersonalDataChange={handlePersonalDataChange}
                    onSubmit={handleKtpSubmit}
                    isComplete={isKtpComplete}
                    collapsed={false}
                    onScanClick={() => setIsKtpModalOpen(true)}
                    accessToken={accessToken}
                    onScanDataReceived={setPersonalData}
                    ktpId={ktpId}
                    pendaftaranData={pendaftaranData}
                    onDeleteSuccess={handleKtpDeleteSuccess}
                />

                {/* Pendaftaran & Upload Dokumen */}
                <PendaftaranForm
                    formData={formData}
                    onFormDataChange={setFormData}
                    files={files}
                    onFileChange={handleFileChange}
                    onPreview={setPreviewFile}
                    pendaftaranData={pendaftaranData}
                    collapsed={false}
                    isSubmitting={isSubmittingPendaftaran}
                    accessToken={accessToken}
                    onSuccess={handlePendaftaranSuccess}
                    ktpId={ktpId}
                    onDeleteSuccess={handleKtpDeleteSuccess}
                />
            </>
        );
    };

    return (
        <div className="grid">
            <Toast ref={toast} />
            <KtpScannerModal
                visible={isKtpModalOpen}
                onClose={() => setIsKtpModalOpen(false)}
                onSave={handleKtpSave}
                scanKtp={scanKtp}
                onFileSelect={(file) => handleFileChange('ktpFile', file)}
                authToken={accessToken}
            />
            <FilePreviewModal file={previewFile} onHide={() => setPreviewFile(null)} />
            <div className="col-12">
                <Card title="Pendaftaran Magang" className="shadow-2">
                    {renderContent()}
                </Card>
            </div>
        </div>
    );
};

export default UserPendaftaran;
