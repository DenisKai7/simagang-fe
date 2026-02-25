"use client";

import React, { useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { useAuth } from '../../../../../layout/context/AuthContext';

// --- PERBAIKAN 1: Hapus prop 'selected' karena tidak lagi menangani bulk delete ---
const LogbookConfirmDeleteDialog = ({ visible, onHide, entry, onDeleteSuccess, showToast }) => {
    const { accessToken } = useAuth();
    const [loading, setLoading] = useState(false);

    // Guard clause untuk mencegah error jika 'entry' tidak ada
    if (!entry) {
        return null;
    }

    // --- PERBAIKAN 2: Sederhanakan handleDelete untuk fokus pada satu entri ---
    const handleDelete = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/users/logbook/${entry.id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                }
            });

            if (!res.ok) {
                const result = await res.json();
                throw new Error(result.message || 'Failed to delete entry.');
            }

            showToast('success', 'Success', 'Logbook entry deleted successfully.');
            onDeleteSuccess(); // Panggil callback untuk refresh data
            onHide(); // Tutup dialog
        } catch (error) {
            showToast('error', 'Error', error.message);
        } finally {
            setLoading(false);
        }
    };    const footerContent = (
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

    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        return new Date(dateString).toLocaleDateString("id-ID", {
            day: '2-digit', month: 'long', year: 'numeric'
        });
    };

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
                        Hapus Entri Logbook?
                    </h3>
                    <p className="text-color-secondary">
                        Anda akan menghapus entri logbook tanggal <strong>{formatDate(entry.date)}</strong>.
                        <br />
                        Aksi ini tidak dapat dibatalkan.
                    </p>
                </div>
            </div>
        </Dialog>
    );
};

export default LogbookConfirmDeleteDialog;
