"use client";

import React, { useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { useAuth } from '../../../../../layout/context/AuthContext';

// Dialog untuk menghapus satu config
export const ConfirmDeleteDialog = ({ visible, onHide, config, onDeleteSuccess, showToast }) => {
    const { accessToken } = useAuth();
    const [loading, setLoading] = useState(false);

    const handleDelete = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/admin/certificate-configs/${config.id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${accessToken}` }
            });
            const result = await res.json();
            if (!res.ok) throw new Error(result.message);
            showToast('success', 'Berhasil', 'Config berhasil dihapus');
            onDeleteSuccess();
            onHide();
        } catch (error) {
            showToast('error', 'Gagal', error.message || 'Gagal menghapus config');
        } finally {
            setLoading(false);
        }
    };

    const footerContent = (
        <div className="flex justify-content-center gap-2">
            <Button
                label="Batal"
                icon="pi pi-times"
                severity="secondary"
                outlined
                onClick={onHide}
                disabled={loading}
            />
            <Button
                label="Ya, Hapus"
                icon="pi pi-trash"
                severity="danger"
                onClick={handleDelete}
                loading={loading}
            />
        </div>
    );

    return (
        <Dialog
            header="Konfirmasi Hapus"
            visible={visible}
            onHide={onHide}
            modal
            style={{ width: "25rem" }}
            footer={footerContent}
        >
            <div className="flex flex-column align-items-center text-center gap-4 py-4">
                <i className="pi pi-exclamation-triangle text-red-500 text-6xl" />

                <div>
                    <h3 className="font-bold mb-2">
                        Hapus Config?
                    </h3>
                    <p className="text-color-secondary">
                        Anda akan menghapus config <strong>{config?.config_name}</strong>.
                        <br />
                        Aksi ini tidak dapat dibatalkan.
                    </p>
                </div>
            </div>
        </Dialog>
    );
};

// Dialog untuk menghapus banyak config
export const ConfirmDeleteManyDialog = ({ visible, onHide, configs, onDeleteSuccess, showToast }) => {
    const { accessToken } = useAuth();
    const [loading, setLoading] = useState(false);

    const handleDeleteMany = async () => {
        setLoading(true);
        const ids = configs.map(t => t.id);
        try {
            const res = await fetch('/api/admin/certificate-configs/delete-many', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ ids })
            });
            const result = await res.json();
            if (!res.ok) throw new Error(result.message);
            showToast('success', 'Berhasil', `${ids.length} config berhasil dihapus`);
            onDeleteSuccess();
            onHide();
        } catch (error) {
            showToast('error', 'Gagal', error.message || 'Gagal menghapus config');
        } finally {
            setLoading(false);
        }
    };

    const footerContent = (
        <div className="flex justify-content-center gap-2">
            <Button
                label="Batal"
                icon="pi pi-times"
                severity="secondary"
                outlined
                onClick={onHide}
                disabled={loading}
            />
            <Button
                label="Ya, Hapus"
                icon="pi pi-trash"
                severity="danger"
                onClick={handleDeleteMany}
                loading={loading}
            />
        </div>
    );

    return (
        <Dialog
            header="Konfirmasi Hapus"
            visible={visible}
            onHide={onHide}
            modal
            style={{ width: "25rem" }}
            footer={footerContent}
        >
            <div className="flex flex-column align-items-center text-center gap-4 py-4">
                <i className="pi pi-exclamation-triangle text-red-500 text-6xl" />

                <div>
                    <h3 className="font-bold mb-2">
                        Hapus {configs.length} Config?
                    </h3>
                    <p className="text-color-secondary">
                        Anda akan menghapus <strong>{configs.length}</strong> config yang dipilih.
                        <br />
                        Aksi ini tidak dapat dibatalkan.
                    </p>
                </div>
            </div>
        </Dialog>
    );
};

// Dialog untuk konfirmasi set active config
export const ConfirmSetActiveDialog = ({ visible, onHide, config, onSetActiveSuccess, showToast }) => {
    const { accessToken } = useAuth();
    const [loading, setLoading] = useState(false);

    const handleSetActive = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/admin/certificate-configs/${config.id}/set-active`, {
                method: 'PATCH',
                headers: { 'Authorization': `Bearer ${accessToken}` }
            });
            const result = await res.json();
            if (!res.ok) throw new Error(result.message);
            showToast('success', 'Berhasil', 'Config telah diatur sebagai aktif.');
            onSetActiveSuccess();
            onHide();
        } catch (error) {
            showToast('error', 'Error', error.message || 'Gagal mengatur config aktif.');
        } finally {
            setLoading(false);
        }
    };

    const footer = (
        <>
            <Button label="Batal" icon="pi pi-times" onClick={onHide} className="p-button-text" />
            <Button label="Ya, Aktifkan" icon="pi pi-check" onClick={handleSetActive} loading={loading} severity="success" />
        </>
    );

    return (
        <Dialog visible={visible} onHide={onHide} style={{ width: '450px' }} modal footer={footer} header="Konfirmasi Aktifkan Config">
            <div className="flex align-items-center gap-3 mb-3">
                <i className="pi pi-exclamation-triangle text-orange-500" style={{ fontSize: '2rem' }}></i>
                <div>
                    <p className="m-0 mb-2">
                        Apakah Anda yakin ingin mengaktifkan config <strong>{config?.config_name}</strong>?
                    </p>
                    <p className="m-0 text-sm text-orange-600">
                        <strong>Peringatan:</strong> Config yang sedang aktif saat ini akan otomatis menjadi tidak aktif.
                    </p>
                </div>
            </div>
        </Dialog>
    );
};
