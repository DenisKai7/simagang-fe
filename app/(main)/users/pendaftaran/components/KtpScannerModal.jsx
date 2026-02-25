import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Toast } from 'primereact/toast';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { ProgressSpinner } from 'primereact/progressspinner';

function KtpScannerModal({ visible, onClose, onSave, scanKtp, onFileSelect, authToken }) {
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [extractedData, setExtractedData] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const toast = useRef(null);
    const fileInputRef = useRef(null);

    useEffect(() => {
        if (!selectedFile) {
            return;
        }
        const objectUrl = URL.createObjectURL(selectedFile);
        setPreviewUrl(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [selectedFile]);

    const handleFileSelect = (file) => {
        if (file && file.type.startsWith('image/')) {
            setSelectedFile(file);
            if (onFileSelect) {
                onFileSelect(file);
            }
        } else {
            toast.current.show({
                severity: 'warn',
                summary: 'File Tidak Sesuai',
                detail: 'Harap pilih file gambar.',
                life: 3000
            });
        }
    };

    const onFileInputChange = (e) => {
        if (e.target.files && e.target.files.length > 0) {
            handleFileSelect(e.target.files[0]);
        }
    };

    const handleDragEvents = (e, dragging) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(dragging);
    };

    const handleDrop = (e) => {
        handleDragEvents(e, false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleFileSelect(e.dataTransfer.files[0]);
            e.dataTransfer.clearData();
        }
    };

    const handleScanClick = useCallback(async () => {
        if (!selectedFile) return;
        setIsLoading(true);
        try {
            const formData = new FormData();
            formData.append('ktp_image', selectedFile);
            const response = await scanKtp(formData);
            const ktpData = response.data || response.result || response;
            const sanitizedData = {
                nik: ktpData.nik || '',
                nama: ktpData.nama || '',
                tempat_lahir: ktpData.tempat_lahir || '',
                tgl_lahir: ktpData.tgl_lahir || '',
                jenis_kelamin: ktpData.jenis_kelamin || '',
                alamat: ktpData.alamat || '',
                rt_rw: ktpData.rt_rw || '',
                kel_desa: ktpData.kel_desa || '',
                kecamatan: ktpData.kecamatan || '',
                kabupaten: ktpData.kabupaten || '',
                provinsi: ktpData.provinsi || '',
                agama: ktpData.agama || '',
                status_perkawinan: ktpData.status_perkawinan || '',
                pekerjaan: ktpData.pekerjaan || '',
                kewarganegaraan: ktpData.kewarganegaraan || '',
                golongan_darah: ktpData.golongan_darah || '',
            };
            setExtractedData(sanitizedData);
            toast.current.show({ severity: 'success', summary: 'Berhasil', detail: 'Data KTP berhasil diekstrak.' });
        } catch (err) {
            toast.current.show({ severity: 'error', summary: 'Error', detail: err.message || 'Gagal memindai KTP.' });
        } finally {
            setIsLoading(false);
        }
    }, [selectedFile, scanKtp]);

    const handleFormChange = (event) => {
        const { name, value } = event.target;
        setExtractedData(prev => ({ ...prev, [name]: value }));
    };

    // --- PERBAIKAN DI FUNGSI INI ---
    const handleFinalSave = async () => {
        if (extractedData) {
            // Transformasi data agar sesuai dengan struktur state `personalData` di KtpForm
            const formattedData = {
                ...extractedData,
                // 1. Menggabungkan tempat dan tanggal lahir menjadi satu field
                tempat_tgl_lahir: [extractedData.tempat_lahir, extractedData.tgl_lahir].filter(Boolean).join(', '),
                // 2. Mengganti nama key 'kel_desa' menjadi 'desa'
                desa: extractedData.kel_desa || '',
            };

            // Hapus key lama agar tidak ada duplikasi data di state parent
            delete formattedData.tempat_lahir;
            delete formattedData.tgl_lahir;
            delete formattedData.kel_desa;

            // Kirim data yang sudah diformat ke parent component
            onSave(formattedData);
            onClose();
            toast.current.show({
                severity: 'success',
                summary: 'Berhasil',
                detail: 'Data KTP berhasil diterapkan ke form!'
            });
        }
    };

    const resetState = () => {
        setSelectedFile(null);
        setPreviewUrl(null);
        setExtractedData(null);
        setIsLoading(false);
        setIsSaving(false);
        if (onFileSelect) {
            onFileSelect(null);
        }
    };

    const footerContent = (
        <div className="flex justify-content-between align-items-center">
            <Button label="Batal" icon="pi pi-times" onClick={onClose} className="p-button-text" />
            <div>
                {extractedData && (
                    <Button label="Scan Ulang" icon="pi pi-refresh" onClick={resetState} className="p-button-secondary mr-2" />
                )}
                <Button label="Gunakan Data Ini" icon="pi pi-check" onClick={handleFinalSave} disabled={!extractedData || isSaving} loading={isSaving} />
            </div>
        </div>
    );

    const renderUploadView = () => (
        <div
            className={`border-2 border-dashed p-8 text-center rounded-lg cursor-pointer transition-colors duration-300 ${isDragging ? 'border-primary bg-primary-lighter' : 'border-gray-300 hover:border-primary'}`}
            onClick={() => fileInputRef.current.click()}
            onDragEnter={(e) => handleDragEvents(e, true)}
            onDragOver={(e) => handleDragEvents(e, true)}
            onDragLeave={(e) => handleDragEvents(e, false)}
            onDrop={handleDrop}
        >
            <i className="pi pi-upload text-5xl text-primary mb-4"></i>
            <h4 className="text-xl font-semibold mb-2">Jatuhkan atau Pilih Gambar KTP</h4>
            <p className="text-gray-500">Upload gambar untuk mengisi form secara otomatis.</p>
        </div>
    );

    const renderPreviewView = () => (
        <div className="relative text-center">
            {isLoading && (
                <div className="absolute inset-0 bg-black bg-opacity-50 flex flex-column justify-content-center align-items-center z-10 rounded-lg">
                    <ProgressSpinner style={{width: '50px', height: '50px'}} strokeWidth="8" />
                    <p className="text-white mt-3 text-lg">Memindai KTP...</p>
                </div>
            )}
            <img src={previewUrl} alt="Preview KTP" className="max-w-full max-h-64 h-auto object-contain mx-auto rounded-lg shadow-md" />
            <div className="mt-4">
                <p className="font-bold">{selectedFile.name}</p>
                <p className="text-sm text-gray-500">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
            </div>
            <div className="flex justify-content-center gap-2 mt-4">
                <Button label="Ganti File" icon="pi pi-file-edit" className="p-button-outlined" onClick={() => fileInputRef.current.click()} disabled={isLoading} />
                <Button label="Mulai Scan KTP" icon="pi pi-search" onClick={handleScanClick} loading={isLoading} />
            </div>
        </div>
    );

    const renderResultsForm = () => (
        <div className="fade-in">
            <div className="mb-4 p-3 bg-green-50 border-round border-1 border-green-200">
                <div className="flex align-items-center">
                    <i className="pi pi-check-circle text-green-500 mr-2 text-xl"></i>
                    <span className="text-green-700 font-semibold">Data KTP berhasil diekstrak! Periksa dan edit jika diperlukan.</span>
                </div>
            </div>
            <div className="p-fluid formgrid grid">
                 <div className="field col-12 md:col-6">
                    <label htmlFor="nik" className="font-semibold">NIK *</label>
                    <InputText id="nik" name="nik" value={extractedData.nik || ''} onChange={handleFormChange} placeholder="Nomor Induk Kependudukan" />
                </div>
                <div className="field col-12 md:col-6">
                    <label htmlFor="nama" className="font-semibold">Nama Lengkap *</label>
                    <InputText id="nama" name="nama" value={extractedData.nama || ''} onChange={handleFormChange} placeholder="Nama lengkap sesuai KTP" />
                </div>
                <div className="field col-12 md:col-4">
                    <label htmlFor="tempat_lahir" className="font-semibold">Tempat Lahir</label>
                    <InputText id="tempat_lahir" name="tempat_lahir" value={extractedData.tempat_lahir || ''} onChange={handleFormChange} />
                </div>
                <div className="field col-12 md:col-4">
                    <label htmlFor="tgl_lahir" className="font-semibold">Tanggal Lahir</label>
                    <InputText id="tgl_lahir" name="tgl_lahir" value={extractedData.tgl_lahir || ''} onChange={handleFormChange} />
                </div>
                <div className="field col-12 md:col-4">
                    <label htmlFor="jenis_kelamin" className="font-semibold">Jenis Kelamin</label>
                    <InputText id="jenis_kelamin" name="jenis_kelamin" value={extractedData.jenis_kelamin || ''} onChange={handleFormChange} />
                </div>
                <div className="field col-12">
                    <label htmlFor="alamat" className="font-semibold">Alamat</label>
                    <InputTextarea id="alamat" name="alamat" value={extractedData.alamat || ''} onChange={handleFormChange} rows={2} />
                </div>
                <div className="field col-12 md:col-4">
                    <label htmlFor="kel_desa" className="font-semibold">Kelurahan/Desa</label>
                    <InputText id="kel_desa" name="kel_desa" value={extractedData.kel_desa || ''} onChange={handleFormChange} />
                </div>
                 <div className="field col-12 md:col-4">
                    <label htmlFor="rt_rw" className="font-semibold">RT/RW</label>
                    <InputText id="rt_rw" name="rt_rw" value={extractedData.rt_rw || ''} onChange={handleFormChange} placeholder="000/000" />
                </div>
                <div className="field col-12 md:col-4">
                    <label htmlFor="kecamatan" className="font-semibold">Kecamatan</label>
                    <InputText id="kecamatan" name="kecamatan" value={extractedData.kecamatan || ''} onChange={handleFormChange} placeholder="Nama kecamatan" />
                </div>
                <div className="field col-12 md:col-6">
                    <label htmlFor="kabupaten" className="font-semibold">Kabupaten/Kota</label>
                    <InputText id="kabupaten" name="kabupaten" value={extractedData.kabupaten || ''} onChange={handleFormChange} placeholder="Kabupaten/kota" />
                </div>
                <div className="field col-12 md:col-6">
                    <label htmlFor="provinsi" className="font-semibold">Provinsi</label>
                    <InputText id="provinsi" name="provinsi" value={extractedData.provinsi || ''} onChange={handleFormChange} placeholder="Provinsi" />
                </div>
                <div className="field col-12 md:col-6">
                    <label htmlFor="agama" className="font-semibold">Agama</label>
                    <InputText id="agama" name="agama" value={extractedData.agama || ''} onChange={handleFormChange} placeholder="Agama" />
                </div>
                <div className="field col-12 md:col-6">
                    <label htmlFor="status_perkawinan" className="font-semibold">Status Perkawinan</label>
                    <InputText id="status_perkawinan" name="status_perkawinan" value={extractedData.status_perkawinan || ''} onChange={handleFormChange} placeholder="BELUM KAWIN / KAWIN" />
                </div>
                <div className="field col-12 md:col-6">
                    <label htmlFor="pekerjaan" className="font-semibold">Pekerjaan</label>
                    <InputText id="pekerjaan" name="pekerjaan" value={extractedData.pekerjaan || ''} onChange={handleFormChange} placeholder="Pekerjaan" />
                </div>
                <div className="field col-12 md:col-6">
                    <label htmlFor="kewarganegaraan" className="font-semibold">Kewarganegaraan</label>
                    <InputText id="kewarganegaraan" name="kewarganegaraan" value={extractedData.kewarganegaraan || ''} onChange={handleFormChange} placeholder="WNI / WNA" />
                </div>
            </div>
        </div>
    );

    return (
        <Dialog
            header="Scan KTP Otomatis"
            visible={visible}
            style={{ width: '70vw', maxWidth: '800px' }}
            onHide={onClose}
            footer={footerContent}
            maximizable
            blockScroll
            onShow={resetState}
        >
            <Toast ref={toast} />
            {/* Hidden file input that's always available */}
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={onFileInputChange}
            />
            {!extractedData ? (
                !selectedFile ? renderUploadView() : renderPreviewView()
            ) : (
                renderResultsForm()
            )}
        </Dialog>
    );
}

export default KtpScannerModal;
