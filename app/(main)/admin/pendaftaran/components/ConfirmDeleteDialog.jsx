"use client";

import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { useState } from "react";
import { useAuth } from "../../../../../layout/context/AuthContext";

const ConfirmDeleteDialog = ({
    visible,
    onHide,
    itemToDelete,
    onDeleteSuccess,
    showToast
}) => {
    const { accessToken } = useAuth();
    const [loading, setLoading] = useState(false);

    const handleDelete = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/admin/pendaftaran/${itemToDelete.id}`, {
                method: "DELETE",
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                }
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message);

            showToast("success", "Berhasil", "Pendaftaran berhasil dihapus");
            onDeleteSuccess();
            onHide();
        } catch (error) {
            showToast("error", "Gagal", error.message);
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
                        Hapus Pendaftaran?
                    </h3>
                    <p className="text-color-secondary">
                        Anda akan menghapus pendaftaran dari <strong>{itemToDelete?.user_name}</strong>
                        {itemToDelete?.institution_name && ` (${itemToDelete.institution_name})`}.
                        <br />
                        Aksi ini tidak dapat dibatalkan.
                    </p>
                </div>
            </div>
        </Dialog>
    );
};

export default ConfirmDeleteDialog;
