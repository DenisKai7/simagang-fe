"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Avatar } from 'primereact/avatar';
import { Toast } from 'primereact/toast';
import { Dialog } from 'primereact/dialog';
import { Password } from 'primereact/password'; // --- TAMBAHAN BARU ---
import { useAuth } from "../../../../layout/context/AuthContext"; // Sesuaikan path jika perlu

// --- Komponen Anak ---

// 1. Komponen Popup untuk Upload Avatar
const AvatarUploadDialog = ({ visible, onHide, onConfirmUpload }) => {
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef(null);

    const handleFileSelect = (file) => {
        if (file) {
            if (!file.type.startsWith('image/')) {
                alert('Hanya file gambar yang diperbolehkan');
                return;
            }
            if (file.size > 5 * 1024 * 1024) { // 5MB Limit
                alert('Ukuran file maksimal 5MB');
                return;
            }
            setSelectedFile(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleDrop = (e) => { e.preventDefault(); setIsDragging(false); const files = e.dataTransfer.files; if (files.length > 0) handleFileSelect(files[0]); };
    const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
    const handleDragLeave = (e) => { e.preventDefault(); setIsDragging(false); };
    const handleFileInputChange = (e) => { handleFileSelect(e.target.files[0]); };

    const handleConfirm = () => {
        if (selectedFile) {
            onConfirmUpload(selectedFile);
            resetDialog();
        }
    };

    const resetDialog = () => {
        setSelectedFile(null);
        setPreviewUrl(null);
        setIsDragging(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleClose = () => { resetDialog(); onHide(); };

    const dialogFooter = (
        <div className="flex justify-content-end gap-2">
            <Button label="Batal" icon="pi pi-times" onClick={handleClose} className="p-button-text" />
            <Button label="Upload" icon="pi pi-check" onClick={handleConfirm} autoFocus disabled={!selectedFile} />
        </div>
    );

    return (
        <Dialog header="Ganti Foto Profil" visible={visible} style={{ width: '400px', maxWidth: '90vw' }} onHide={handleClose} modal footer={dialogFooter}>
            <div className="flex flex-column gap-3">
                <div className="text-center">
                    <div
                        onDrop={handleDrop} onDragOver={handleDragOver} onDragLeave={handleDragLeave}
                        onClick={() => fileInputRef.current?.click()}
                        style={{ border: isDragging ? '2px dashed #3B82F6' : '2px dashed #dee2e6', borderRadius: '8px', padding: '2rem', cursor: 'pointer', transition: 'all 0.3s ease', backgroundColor: isDragging ? '#f0f9ff' : '#f8f9fa' }}
                    >
                        {previewUrl ? (
                            <img src={previewUrl} alt="Preview" style={{ width: '120px', height: '120px', borderRadius: '50%', objectFit: 'cover', marginBottom: '1rem' }} />
                        ) : (
                            <div className="flex flex-column align-items-center">
                                <i className="pi pi-cloud-upload" style={{ fontSize: '3rem', color: '#6c757d', marginBottom: '1rem' }} />
                                <p className="text-color-secondary m-0">{isDragging ? 'Lepaskan file di sini' : 'Klik atau drag gambar ke sini'}</p>
                                <small className="text-color-secondary">Format: JPG, PNG, GIF • Maks: 5MB</small>
                            </div>
                        )}
                    </div>
                </div>
                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileInputChange} style={{ display: 'none' }} />
                {previewUrl && (
                    <div className="flex justify-content-center gap-2">
                        <Button label="Pilih File Lain" icon="pi pi-refresh" onClick={() => fileInputRef.current?.click()} className="p-button-outlined p-button-secondary" />
                        <Button label="Hapus" icon="pi pi-trash" onClick={resetDialog} className="p-button-outlined p-button-danger" />
                    </div>
                )}
            </div>
        </Dialog>
    );
};

// 2. Komponen Kartu Foto Profil
const ProfileAvatarCard = ({ user, onGantiFotoClick }) => (
    <Card title="Foto Profil" className="h-full shadow-2">
        <div className="text-center flex flex-column h-full">
            <Avatar
                image={user.avatar_url}
                label={user.name ? user.name[0].toUpperCase() : 'A'}
                size="xlarge"
                shape="circle"
                className="mb-3 mx-auto"
            />
            <h5 className="mt-0 mb-1">{user.name}</h5>
            <p className="text-color-secondary mt-0">{user.email}</p>
            <div className="mt-auto">
                <Button label="Ganti Foto" icon="pi pi-camera" className="w-full" outlined onClick={onGantiFotoClick} />
            </div>
        </div>
    </Card>
);

// 3. Komponen Form Informasi Pribadi (Diperbarui)
const ProfileInformationForm = ({ formData, handleInputChange, onUpdate, onOpenPasswordDialog, loading }) => (
    <Card title="Informasi Pribadi" className="h-full shadow-2">
        <div className="p-fluid flex flex-column h-full">
            <div className="field">
                <label htmlFor="name">Nama Lengkap</label>
                <InputText id="name" value={formData.name || ''} onChange={handleInputChange} />
            </div>
            <div className="field">
                <label htmlFor="email">Email</label>
                <InputText id="email" value={formData.email || ''} onChange={handleInputChange} type="email" />
            </div>
            <div className="formgrid grid">
                <div className="field col"><label htmlFor="role">Role</label><InputText id="role" value={formData.role || ''} disabled /></div>
                <div className="field col"><label htmlFor="status">Status</label><InputText id="status" value={formData.status || ''} disabled /></div>
            </div>
            <div className="mt-auto flex justify-content-between">
                <Button label="Ubah Password" icon="pi pi-key" className="p-button-text" onClick={onOpenPasswordDialog} />
                <Button label="Update Pribadi" icon="pi pi-check" loading={loading} onClick={onUpdate} />
            </div>
        </div>
    </Card>
);

// 4. Komponen Popup untuk Ubah Password (Baru)
const PasswordUpdateDialog = ({ visible, onHide, onConfirm, loading }) => {
    const [passwords, setPasswords] = useState({ newPassword: '', confirmPassword: '' });

    const handleConfirm = () => {
        if (passwords.newPassword !== passwords.confirmPassword) {
            alert("Password baru tidak cocok.");
            return;
        }
        onConfirm({ newPassword: passwords.newPassword });
    };

    const footer = (
        <div>
            <Button label="Batal" icon="pi pi-times" onClick={onHide} className="p-button-text" />
            <Button label="Simpan Perubahan" icon="pi pi-check" onClick={handleConfirm} loading={loading} />
        </div>
    );

    return (
        <Dialog header="Ubah Password" visible={visible} style={{ width: '400px' }} onHide={onHide} modal footer={footer}>
            <div className="p-fluid flex flex-column gap-3">
                <div className="field"><label htmlFor="newPassword">Password Baru</label><Password id="newPassword" value={passwords.newPassword} onChange={(e) => setPasswords(p => ({...p, newPassword: e.target.value}))} feedback={false} toggleMask /></div>
                <div className="field"><label htmlFor="confirmPassword">Konfirmasi Password Baru</label><Password id="confirmPassword" value={passwords.confirmPassword} onChange={(e) => setPasswords(p => ({...p, confirmPassword: e.target.value}))} feedback={false} toggleMask /></div>
            </div>
        </Dialog>
    );
};

// --- KOMPONEN UTAMA ---
const AdminProfile = () => {
    const { accessToken, user, refreshUserData } = useAuth();
    const toast = useRef(null);
    const [formData, setFormData] = useState({});
    const [pageLoading, setPageLoading] = useState(true);
    const [profileUpdateLoading, setProfileUpdateLoading] = useState(false);
    const [isAvatarDialogOpen, setIsAvatarDialogOpen] = useState(false);
    const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false); // State baru

    useEffect(() => {
        if (user) {
            setFormData(user);
            setPageLoading(false);
        }
    }, [user]);

    const handleInputChange = (e) => {
        const { id, value } = e.target;
        setFormData(prev => ({ ...prev, [id]: value }));
    };

    const handleConfirmAvatarUpload = async (file) => {
        if (!file || !accessToken) return;

        setIsAvatarDialogOpen(false);
        const avatarFormData = new FormData();
        avatarFormData.append('avatar', file);

        try {
            await fetch('/api/admin/profile', {
                method: 'PATCH',
                headers: { 'Authorization': `Bearer ${accessToken}` },
                body: avatarFormData
            });
            toast.current.show({ severity: 'success', summary: 'Berhasil', detail: 'Foto profil berhasil diperbarui' });
            await refreshUserData();
        } catch (error) {
            toast.current.show({ severity: 'error', summary: 'Error', detail: error.message || 'Gagal mengunggah foto' });
        }
    };

    const handleUpdateProfileInfo = async () => {
        setProfileUpdateLoading(true);
        const dataToUpdate = new FormData();
        dataToUpdate.append('name', formData.name);
        dataToUpdate.append('email', formData.email);
        try {
            await fetch('/api/admin/profile', { method: 'PATCH', headers: { 'Authorization': `Bearer ${accessToken}` }, body: dataToUpdate });
            toast.current.show({ severity: 'success', summary: 'Berhasil', detail: 'Informasi pribadi berhasil diperbarui' });
            await refreshUserData();
        } catch (error) {
            toast.current.show({ severity: 'error', summary: 'Error', detail: error.message || 'Gagal memperbarui profil' });
        } finally {
            setProfileUpdateLoading(false);
        }
    };

    // --- FUNGSI BARU UNTUK UPDATE PASSWORD ---
    const handleUpdatePassword = async ({ newPassword }) => {
        setProfileUpdateLoading(true);
        try {
            const formData = new FormData();
            formData.append('password', newPassword);

            const res = await fetch('/api/admin/profile', {
                method: 'PATCH',
                headers: { 'Authorization': `Bearer ${accessToken}` },
                body: formData
            });

            const result = await res.json();
            if (!res.ok) throw new Error(result.message || "Gagal mengubah password");

            toast.current.show({ severity: 'success', summary: 'Berhasil', detail: 'Password berhasil diubah.' });
            setIsPasswordDialogOpen(false);
        } catch (error) {
            showToast('error', 'Error', error.message);
        } finally {
            setProfileUpdateLoading(false);
        }
    };

    if (pageLoading) return <p>Loading profile...</p>;

    return (
        <div className="p-fluid">
            <Toast ref={toast} />
            <div className="grid">
                <div className="col-12 md:col-4">
                    <ProfileAvatarCard
                        user={formData}
                        onGantiFotoClick={() => setIsAvatarDialogOpen(true)}
                    />
                </div>
                <div className="col-12 md:col-8">
                    <ProfileInformationForm
                        formData={formData}
                        handleInputChange={handleInputChange}
                        onUpdate={handleUpdateProfileInfo}
                        onOpenPasswordDialog={() => setIsPasswordDialogOpen(true)}
                        loading={profileUpdateLoading}
                    />
                </div>
            </div>

            <AvatarUploadDialog
                visible={isAvatarDialogOpen}
                onHide={() => setIsAvatarDialogOpen(false)}
                onConfirmUpload={handleConfirmAvatarUpload}
            />
            <PasswordUpdateDialog
                visible={isPasswordDialogOpen}
                onHide={() => setIsPasswordDialogOpen(false)}
                onConfirm={handleUpdatePassword}
                loading={profileUpdateLoading}
            />
        </div>
    );
};

export default AdminProfile;
