"use client";

import React, { useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { useAuth } from '../../../../../layout/context/AuthContext';

// Dialog untuk menghapus SATU SERTIFIKAT
export const ConfirmDeleteDialog = ({ visible, onHide, certificate, onDeleteSuccess, showToast }) => {
    const { accessToken } = useAuth();
    const [loading, setLoading] = useState(false);

    const handleDelete = async () => {
        if (!certificate?.id) {
            showToast('error', 'Error', 'Certificate ID not found.');
            return;
        }
        setLoading(true);
        try {
            const res = await fetch(`/api/admin/sertifikat/${certificate.id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${accessToken}` }
            });
            const result = await res.json();
            if (!res.ok) throw new Error(result.message);
            showToast('success', 'Berhasil', 'Sertifikat berhasil dihapus');
            onDeleteSuccess();
            onHide();
        } catch (error) {
            showToast('error', 'Gagal', error.message || 'Gagal menghapus sertifikat');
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
                        Hapus Sertifikat?
                    </h3>
                    <p className="text-color-secondary">
                        Anda akan menghapus sertifikat milik <strong>{certificate?.user_name}</strong>.
                        <br />
                        Aksi ini tidak dapat dibatalkan.
                    </p>
                </div>
            </div>
        </Dialog>
    );
};

// Dialog untuk menghapus BANYAK SERTIFIKAT
export const ConfirmDeleteManyDialog = ({ visible, onHide, certificates, onDeleteSuccess, showToast }) => {
    const { accessToken } = useAuth();
    const [loading, setLoading] = useState(false);

    const handleDeleteMany = async () => {
        setLoading(true);
        const ids = certificates.map(c => c.id);
        try {
            const res = await fetch(`/api/admin/sertifikat/delete-many`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ ids })
            });
            const result = await res.json();
            if (!res.ok) throw new Error(result.message);
            showToast('success', 'Berhasil', `${ids.length} sertifikat berhasil dihapus`);
            onDeleteSuccess();
            onHide();
        } catch (error) {
            showToast('error', 'Gagal', error.message || 'Gagal menghapus sertifikat');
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
                        Hapus {certificates.length} Sertifikat?
                    </h3>
                    <p className="text-color-secondary">
                        Anda akan menghapus <strong>{certificates.length}</strong> sertifikat yang dipilih.
                        <br />
                        Aksi ini tidak dapat dibatalkan.
                    </p>
                </div>
            </div>
        </Dialog>
    );
};
