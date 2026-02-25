"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Avatar } from 'primereact/avatar';
import { Toast } from 'primereact/toast';
import { Dropdown } from 'primereact/dropdown';
import { Dialog } from 'primereact/dialog';
import { Password } from 'primereact/password';
import { AutoComplete } from 'primereact/autocomplete';
import { useAuth } from "../../../../layout/context/AuthContext";

// --- Child Components ---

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
    const handleConfirm = () => { if (selectedFile) { onConfirmUpload(selectedFile); resetDialog(); } };
    const resetDialog = () => { setSelectedFile(null); setPreviewUrl(null); setIsDragging(false); if (fileInputRef.current) fileInputRef.current.value = ''; };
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

const ProfileAvatarCard = ({ user, onGantiFotoClick }) => (
    <Card title="Foto Profil" className="h-full shadow-2">
        <div className="text-center flex flex-column h-full">
            <Avatar image={user.avatar_url} label={user.name ? user.name[0].toUpperCase() : 'U'} size="xlarge" shape="circle" className="mb-3 mx-auto" />
            <h5 className="mt-0 mb-1">{user.name}</h5>
            <p className="text-color-secondary mt-0">{user.email}</p>
            <div className="mt-auto">
                <Button label="Ganti Foto" icon="pi pi-camera" className="w-full" outlined onClick={onGantiFotoClick} />
            </div>
        </div>
    </Card>
);

const ProfileInformationForm = ({ data, setData, onUpdate, onOpenPasswordDialog, loading }) => (
    <Card title="Informasi Pribadi" className="h-full shadow-2">
        <div className="p-fluid flex flex-column h-full">
            <div className="field"><label htmlFor="name">Nama Lengkap</label><InputText id="name" value={data.name || ''} onChange={(e) => setData({ ...data, name: e.target.value })} /></div>
            <div className="field"><label htmlFor="email">Email</label><InputText id="email" value={data.email || ''} onChange={(e) => setData({ ...data, email: e.target.value })} type="email" /></div>
            <div className="formgrid grid">
                <div className="field col"><label htmlFor="role">Role</label><InputText id="role" value={data.role || ''} disabled /></div>
                <div className="field col"><label htmlFor="status">Status</label><InputText id="status" value={data.status || ''} disabled /></div>
            </div>
            <div className="mt-auto flex justify-content-between">
                <Button label="Ubah Password" icon="pi pi-key" className="p-button-text" onClick={onOpenPasswordDialog} />
                <Button label="Perbarui Profil" icon="pi pi-check" loading={loading} onClick={onUpdate} />
            </div>
        </div>
    </Card>
);

const InstitutionInformationForm = ({ data, setData, onUpdate, loading, showToast }) => {
    const institutionTypes = [
        { label: 'Universitas', value: 'Universitas' },
        { label: 'Institut', value: 'Institut' },
        { label: 'Sekolah Tinggi', value: 'Sekolah Tinggi' },
        { label: 'Politeknik', value: 'Politeknik' },
        { label: 'Akademi', value: 'Akademi' },
        { label: 'Akademi Komunitas', value: 'Akademi Komunitas' },
        { label: 'SMA', value: 'SMA' },
        { label: 'SMK', value: 'SMK' },
        { label: 'MA', value: 'MA' }
    ];

    const [institutionSuggestions, setInstitutionSuggestions] = useState([]);
    const [hasSubmitAttempt, setHasSubmitAttempt] = useState(false);
    const searchTimeout = useRef(null);

    // Check if field is empty (required validation)
    const isFieldEmpty = (value) => !value || value.toString().trim() === '';

    // Get error class for required fields - only show if submission was attempted
    const getFieldClass = (value) => hasSubmitAttempt && isFieldEmpty(value) ? 'p-invalid' : '';

    // Handle update with validation
    const handleUpdate = async () => {
        setHasSubmitAttempt(true);

        // Check if all required fields are filled
        const requiredFields = [
            data.type, data.name, data.email, data.address,
            data.lecturer_name, data.whatsapp_supervisor, data.student_id_number
        ];

        const hasEmptyFields = requiredFields.some(field => isFieldEmpty(field));

        if (hasEmptyFields) {
            showToast('error', 'Error', 'Mohon lengkapi semua field yang wajib diisi');
            return;
        }

        await onUpdate();
    };

    const searchInstitutions = (event) => {
        if (searchTimeout.current) clearTimeout(searchTimeout.current);

        searchTimeout.current = setTimeout(async () => {
            const query = event.query;
            if (!query) return;

            try {
                let url = "";
                const isSchool = ["SMA", "SMK", "MA"].includes(data.type);
                const isUniversity = ["Universitas", "Institut", "Sekolah Tinggi", "Politeknik", "Akademi", "Akademi Komunitas"].includes(data.type);

                if (isSchool) {
                    url = `/api/users/institutions/get-schools?nama=${encodeURIComponent(query)}&bentuk_pendidikan=${encodeURIComponent(data.type)}`;
                } else if (isUniversity) {
                    url = `/api/users/institutions/get-pddikti-pt?nama=${encodeURIComponent(query)}`;
                } else {
                    setInstitutionSuggestions([]);
                    return;
                }

                const response = await fetch(url);
                if (!response.ok) throw new Error("Network response was not ok");

                const result = await response.json();

                let suggestions = [];
                if (result.data && Array.isArray(result.data)) {
                    const uniqueLabels = new Set();
                    result.data.forEach((item) => {
                        let label;
                        if (isSchool) {
                            label = `${item.nama} (${item.alamat?.nama_kabupaten || 'Lokasi tidak diketahui'})`;
                        } else {
                            label = `${item.nama}`;
                        }
                        if (!uniqueLabels.has(label)) {
                            uniqueLabels.add(label);
                        }
                    });
                    suggestions = Array.from(uniqueLabels);
                }
                setInstitutionSuggestions(suggestions);
            } catch (error) {
                console.error("Failed to fetch institutions:", error);
                showToast("error", "Error", "Gagal mengambil data institusi.");
            }
        }, 500);
    };    return (
        <Card title="Informasi Institusi" className="shadow-2">
            <div className="p-fluid">
                <div className="formgrid grid">
                    <div className="field col-12 md:col-6">
                        <label htmlFor="institutionType">
                            Jenis Institusi
                        </label>
                        <Dropdown
                            id="institutionType"
                            value={data.type}
                            options={institutionTypes}
                            onChange={(e) => setData({ ...data, type: e.value, name: '' })}
                            placeholder="Pilih Jenis Institusi"
                            className={getFieldClass(data.type)}
                        />
                    </div>
                    <div className="field col-12 md:col-6">
                        <label htmlFor="institutionName">
                            Nama Institusi
                        </label>
                        <AutoComplete
                            id="institutionName"
                            value={data.name || ''}
                            suggestions={institutionSuggestions}
                            completeMethod={searchInstitutions}
                            onChange={(e) => setData({ ...data, name: e.value })}
                            placeholder={data.type ? "Ketik nama institusi..." : "Pilih jenis institusi dulu"}
                            disabled={!data.type}
                            dropdown
                            className={getFieldClass(data.name)}
                        />
                    </div>
                </div>
                <div className="field">
                    <label htmlFor="institutionEmail">
                        Email Institusi
                    </label>
                    <InputText
                        id="institutionEmail"
                        value={data.email || ''}
                        onChange={(e) => setData({ ...data, email: e.target.value })}
                        type="email"
                        className={getFieldClass(data.email)}
                    />
                </div>
                <div className="field">
                    <label htmlFor="institutionAddress">
                        Alamat Institusi
                    </label>
                    <InputText
                        id="institutionAddress"
                        value={data.address || ''}
                        onChange={(e) => setData({ ...data, address: e.target.value })}
                        className={getFieldClass(data.address)}
                    />
                </div>
                <div className="formgrid grid">
                    <div className="field col-12 md:col-6">
                        <label htmlFor="lecturerName">
                            Nama Dosen/Guru Pembimbing
                        </label>
                        <InputText
                            id="lecturerName"
                            value={data.lecturer_name || ''}
                            onChange={(e) => setData({ ...data, lecturer_name: e.target.value })}
                            className={getFieldClass(data.lecturer_name)}
                        />
                    </div>
                    <div className="field col-12 md:col-6">
                        <label htmlFor="whatsappSupervisor">
                            WhatsApp Pembimbing
                        </label>
                        <InputText
                            id="whatsappSupervisor"
                            value={data.whatsapp_supervisor || ''}
                            onChange={(e) => setData({ ...data, whatsapp_supervisor: e.target.value })}
                            className={getFieldClass(data.whatsapp_supervisor)}
                            placeholder="Contoh: 081234567891"
                        />
                        <small className="text-color-secondary">contoh: 081234567891</small>
                    </div>
                </div>
                <div className="field">
                    <label htmlFor="studentId">
                        NIM/NIS
                    </label>
                    <InputText
                        id="studentId"
                        value={data.student_id_number || ''}
                        onChange={(e) => setData({ ...data, student_id_number: e.target.value })}
                        className={getFieldClass(data.student_id_number)}
                    />
                    <small className="text-color-secondary">note: isikan &quot;-&quot; jika tidak punya NIM/NIS</small>
                </div>
                <div className="flex justify-content-end mt-3">
                    <Button
                        label={data.id ? "Perbarui Informasi Institusi" : "Simpan Informasi Institusi"}
                        icon={data.id ? "pi pi-sync" : "pi pi-save"}
                        className="p-button-outlined"
                        onClick={handleUpdate}
                        loading={loading}
                    />
                </div>
            </div>
        </Card>
    );
};

const PasswordUpdateDialog = ({ visible, onHide, onConfirm, loading }) => {
    const [passwords, setPasswords] = useState({ newPassword: '', confirmPassword: '' });
    const handleConfirm = () => { if (passwords.newPassword !== passwords.confirmPassword) { alert("Password baru tidak cocok."); return; } onConfirm({ newPassword: passwords.newPassword }); };
    const footer = ( <div> <Button label="Batal" icon="pi pi-times" onClick={onHide} className="p-button-text" /> <Button label="Simpan Perubahan" icon="pi pi-check" onClick={handleConfirm} loading={loading} /> </div> );
    return (
        <Dialog header="Ubah Password" visible={visible} style={{ width: '400px' }} onHide={onHide} modal footer={footer}>
            <div className="p-fluid flex flex-column gap-3">
                <div className="field"><label htmlFor="newPassword">Password Baru</label><Password id="newPassword" value={passwords.newPassword} onChange={(e) => setPasswords(p => ({...p, newPassword: e.target.value}))} feedback={false} toggleMask /></div>
                <div className="field"><label htmlFor="confirmPassword">Konfirmasi Password Baru</label><Password id="confirmPassword" value={passwords.confirmPassword} onChange={(e) => setPasswords(p => ({...p, confirmPassword: e.target.value}))} feedback={false} toggleMask /></div>
            </div>
        </Dialog>
    );
};

// --- Main Component ---
const UserProfile = () => {
    const toast = useRef(null);
    const { accessToken, user, refreshUserData } = useAuth();
    const [profileData, setProfileData] = useState({});
    const [institutionData, setInstitutionData] = useState({});
    const [loading, setLoading] = useState(true);
    const [updateLoading, setUpdateLoading] = useState(false);
    const [isAvatarDialogOpen, setIsAvatarDialogOpen] = useState(false);
    const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);

    const showToast = (severity, summary, detail) => { toast.current.show({ severity, summary, detail, life: 3000 }); };

    const fetchInstitutionData = useCallback(async () => {
        if (!accessToken || (user && user.role === 'admin')) { setLoading(false); return; };
        try {
            const institutionRes = await fetch('/api/users/institutions', { headers: { 'Authorization': `Bearer ${accessToken}` } });
            const institutionResult = await institutionRes.json();
            if (institutionRes.ok) setInstitutionData(institutionResult.data || {});
            else setInstitutionData({});
        } catch (error) { showToast('error', 'Error', 'Failed to fetch institution data.');
        } finally { setLoading(false); }
    }, [accessToken, user]);

    useEffect(() => {
        if (user) {
            setProfileData(user);
            fetchInstitutionData();
        }
    }, [user, fetchInstitutionData]);

    const handleUpdateProfile = async () => {
        setUpdateLoading(true);
        try {
            const formData = new FormData();
            formData.append('name', profileData.name);
            formData.append('email', profileData.email);
            const res = await fetch('/api/users/profile', { method: 'PATCH', headers: { 'Authorization': `Bearer ${accessToken}` }, body: formData });
            if (!res.ok) throw new Error((await res.json()).message);
            showToast('success', 'Berhasil', 'Profil berhasil diperbarui');
            await refreshUserData();
        } catch (error) { showToast('error', 'Error', error.message || 'Gagal memperbarui profil');
        } finally { setUpdateLoading(false); }
    };

    const handleUpdateInstitution = async () => {
        setUpdateLoading(true);
        try {
            const method = institutionData.id ? 'PATCH' : 'POST';
            const payload = {
                type: institutionData.type, name: institutionData.name, email: institutionData.email,
                address: institutionData.address, lecturer_name: institutionData.lecturer_name,
                whatsapp_supervisor: institutionData.whatsapp_supervisor, student_id_number: institutionData.student_id_number,
            };
            const res = await fetch('/api/users/institutions', {
                method: method,
                headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (!res.ok) throw new Error((await res.json()).message);
            showToast('success', 'Berhasil', 'Informasi institusi berhasil diperbarui');
            await refreshUserData();
            await fetchInstitutionData();
        } catch (error) { showToast('error', 'Error', 'Gagal membuat data institusi Patikan Kamu Sudah Mengisi Semua Kolom');
        } finally { setUpdateLoading(false); }
    };

    const handleConfirmAvatarUpload = async (file) => {
        if (!file || !accessToken) return;
        setIsAvatarDialogOpen(false);
        const formData = new FormData();
        formData.append('avatar', file);
        try {
            const res = await fetch('/api/users/profile', { method: 'PATCH', headers: { 'Authorization': `Bearer ${accessToken}` }, body: formData });
            if (!res.ok) throw new Error((await res.json()).message);
            showToast('success', 'Berhasil', 'Foto profil berhasil diunggah');
            await refreshUserData();
        } catch (error) { showToast('error', 'Error', error.message || 'Gagal mengunggah foto'); }
    };

    const handleUpdatePassword = async ({ newPassword }) => {
        setUpdateLoading(true);
        try {
            const formData = new FormData();
            formData.append('password', newPassword);
            const res = await fetch('/api/users/profile', { method: 'PATCH', headers: { 'Authorization': `Bearer ${accessToken}` }, body: formData });
            const result = await res.json();
            if (!res.ok) throw new Error(result.message || "Gagal mengubah password");
            showToast('success', 'Berhasil', 'Password berhasil diubah.');
            setIsPasswordDialogOpen(false);
        } catch (error) { showToast('error', 'Error', error.message);
        } finally { setUpdateLoading(false); }
    };

    if (loading) return <p>Memuat profil...</p>;

    return (
        <div className="p-fluid">
            <Toast ref={toast} />
            <div className="grid">
                <div className="col-12 md:col-4">
                    <ProfileAvatarCard user={profileData} onGantiFotoClick={() => setIsAvatarDialogOpen(true)} />
                </div>
                <div className="col-12 md:col-8">
                    <ProfileInformationForm data={profileData} setData={setProfileData} onUpdate={handleUpdateProfile} onOpenPasswordDialog={() => setIsPasswordDialogOpen(true)} loading={updateLoading} />
                </div>
                {user && user.role !== 'admin' && (
                    <div className="col-12 mt-4">
                        <InstitutionInformationForm data={institutionData} setData={setInstitutionData} onUpdate={handleUpdateInstitution} loading={updateLoading} showToast={showToast} />
                    </div>
                )}
            </div>
            <AvatarUploadDialog visible={isAvatarDialogOpen} onHide={() => setIsAvatarDialogOpen(false)} onConfirmUpload={handleConfirmAvatarUpload} />
            <PasswordUpdateDialog visible={isPasswordDialogOpen} onHide={() => setIsPasswordDialogOpen(false)} onConfirm={handleUpdatePassword} loading={updateLoading} />
        </div>
    );
};

export default UserProfile;

