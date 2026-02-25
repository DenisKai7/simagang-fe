"use client";

import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { useState } from "react";
import { useAuth } from "../../../../../layout/context/AuthContext";

const ConfirmDeleteDialog = ({
    visible,
    onHide,
    itemToDelete,
    selectedItems = [],
    onDeleteSuccess,
    showToast
}) => {
    const { accessToken } = useAuth();
    const [loading, setLoading] = useState(false);

    const isBulkDelete = !itemToDelete && selectedItems.length > 0;

    const handleDelete = async () => {
        setLoading(true);
        try {
            let res;
            if (isBulkDelete) {
                // API call for bulk delete
                res = await fetch("/api/admin/ktp/delete-many", {
                    method: "POST",
                    headers: {
                        'Authorization': `Bearer ${accessToken}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        ids: selectedItems.map((item) => item.id)
                    })
                });
            } else {
                // API call for single delete
                res = await fetch(`/api/admin/ktp/${itemToDelete.id}`, {
                    method: "DELETE",
                    headers: {
                        'Authorization': `Bearer ${accessToken}`
                    }
                });
            }

            const data = await res.json();
            if (!res.ok) throw new Error(data.message);

            const successMessage = isBulkDelete
                ? `${selectedItems.length} data KTP berhasil dihapus`
                : "Data KTP berhasil dihapus";

            showToast("success", "Berhasil", successMessage);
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

    const getItemName = () => {
        if (isBulkDelete) return `${selectedItems.length} data KTP`;
        return itemToDelete?.name;
    };

    const getItemDetail = () => {
        if (isBulkDelete) {
            return `Anda akan menghapus ${selectedItems.length} data KTP yang dipilih.`;
        }
        return (
            <>
                Anda akan menghapus data KTP milik <strong>{itemToDelete?.name}</strong>
                {itemToDelete?.nik && ` (NIK: ${itemToDelete.nik})`}.
            </>
        );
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
                        Hapus {getItemName()}?
                    </h3>
                    <p className="text-color-secondary">
                        {getItemDetail()}
                        <br />
                        Aksi ini tidak dapat dibatalkan.
                    </p>
                </div>
            </div>
        </Dialog>
    );
};

export default ConfirmDeleteDialog;
