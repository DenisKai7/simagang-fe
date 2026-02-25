"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { InputNumber } from 'primereact/inputnumber';
import { FileUpload } from 'primereact/fileupload';
import { useAuth } from '../../../../../layout/context/AuthContext'; // Sesuaikan path

const ConfigFormDialog = ({ visible, onHide, configData, onSaveSuccess, showToast }) => {
    const { accessToken } = useAuth();
    const [formData, setFormData] = useState({});
    const [loading, setLoading] = useState(false);
    const logoUploadRef = useRef(null);
    const bgUploadRef = useRef(null);

    useEffect(() => {
        if (configData) {
            setFormData(configData);        } else {
            setFormData({
                config_name: '', company_name: '', leader_name: '',
                description: '', certificate_prefix: '', current_sequence: 0
            });
        }
    }, [configData, visible]);

    const handleInputChange = (e, name) => {
        const val = (e.target && e.target.value) || '';
        setFormData(prev => ({ ...prev, [name]: val }));
    };

    const handleSave = async () => {
        setLoading(true);
        const data = new FormData();
        const isEditing = !!configData;
        const fieldsToSend = ['config_name', 'company_name', 'leader_name', 'description', 'certificate_prefix', 'current_sequence'];
        fieldsToSend.forEach(key => {
            if (formData[key] !== undefined) {
                data.append(key, formData[key]);
            }
        });
        const logoFiles = logoUploadRef.current?.getFiles();
        if (logoFiles && logoFiles.length > 0) {
            data.append('company_logo', logoFiles[0]);
        }
        const bgFiles = bgUploadRef.current?.getFiles();
        if (bgFiles && bgFiles.length > 0) {
            data.append('background_image', bgFiles[0]);
        }
        const url = isEditing ? `/api/admin/certificate-configs/${configData.id}` : '/api/admin/certificate-configs';
        const method = isEditing ? 'PATCH' : 'POST';
        try {
            const res = await fetch(url, {
                method: method,
                headers: { 'Authorization': `Bearer ${accessToken}` },
                body: data
            });
            const result = await res.json();
            if (!res.ok) throw new Error(result.message);
            showToast('success', 'Berhasil', `Config berhasil ${isEditing ? 'diubah' : 'dibuat'}.`);
            onSaveSuccess();
            onHide();
        } catch (error) {
            showToast('error', 'Error', error.message || 'Terjadi kesalahan.');
        } finally {
            setLoading(false);
        }
    };

    const dialogFooter = (
        <>
            <Button label="Batal" icon="pi pi-times" onClick={onHide} className="p-button-text" />
            <Button label="Simpan" icon="pi pi-check" onClick={handleSave} loading={loading} />
        </>
    );

    return (
        <Dialog
            header={configData ? "Edit Config" : "Buat Config Baru"}
            visible={visible}
            style={{ width: '450px' }}
            modal
            footer={dialogFooter}
            onHide={onHide}
        >
            <div className="p-fluid">
                <div className="field"><label>Nama Config</label><InputText value={formData.config_name || ''} onChange={(e) => handleInputChange(e, 'config_name')} /></div>
                <div className="field"><label>Nama Perusahaan</label><InputText value={formData.company_name || ''} onChange={(e) => handleInputChange(e, 'company_name')} /></div>
                <div className="field"><label>Nama Pimpinan</label><InputText value={formData.leader_name || ''} onChange={(e) => handleInputChange(e, 'leader_name')} /></div>
                <div className="field"><label>Deskripsi</label><InputTextarea value={formData.description || ''} onChange={(e) => handleInputChange(e, 'description')} rows={3} /></div>
                <div className="field"><label>Prefix Sertifikat</label><InputText value={formData.certificate_prefix || ''} onChange={(e) => handleInputChange(e, 'certificate_prefix')} /></div>
                <div className="field"><label>Urutan Sertifikat</label><InputNumber value={formData.current_sequence || 0} onValueChange={(e) => setFormData(prev => ({ ...prev, current_sequence: e.value }))} min={0} /></div>
                <div className="field">
                    <label>Logo Perusahaan</label>
                    <FileUpload ref={logoUploadRef} mode="basic" name="company_logo" accept="image/*" maxFileSize={10000000} />
                    <small className="p-text-secondary mt-1 d-block">Ukuran maksimal: 10MB.</small>
                </div>
                <div className="field">
                    <label>Gambar Latar</label>
                    <FileUpload ref={bgUploadRef} mode="basic" name="background_image" accept="image/*" maxFileSize={10000000} />
                    <small className="p-text-secondary mt-1 d-block">Ukuran maksimal: 10MB.</small>
                </div>
            </div>
        </Dialog>
    );
};

export default ConfigFormDialog;
