"use client";

import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { useState } from "react";
import { useAuth } from "../../../../../layout/context/AuthContext"; // Sesuaikan path jika perlu

const ConfirmDeleteDialog = ({
    visible,
    onHide,
    itemToDelete,
    selectedItems = [],
    apiPath,
    itemName,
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
                // API call untuk bulk delete
                res = await fetch(`${apiPath}/delete-many`, {
                    // Menggunakan apiPath
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        ids: selectedItems.map((item) => item.id) // item.id lebih generik
                    })
                });
            } else if (itemToDelete) {
                // API call untuk single delete
                res = await fetch(`${apiPath}/${itemToDelete.id}`, {
                    // Menggunakan apiPath
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${accessToken}`
                    }
                });            } else {
                throw new Error("Tidak ada item yang dipilih untuk dihapus.");
            }const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Gagal menghapus");

            const successMessage = isBulkDelete ? `${selectedItems.length} ${itemName} berhasil dihapus` : `${itemName.charAt(0).toUpperCase() + itemName.slice(1)} berhasil dihapus`;

            showToast("success", "Berhasil", successMessage);
            onDeleteSuccess();
            onHide();
        } catch (error) {
            showToast("error", "Gagal", error.message);
        } finally {
            setLoading(false);
        }
    };    const footerContent = (
        <div className="flex justify-content-center gap-2">
            <Button label="Batal" icon="pi pi-times" severity="secondary" outlined onClick={onHide} disabled={loading} />
            <Button label="Ya, Hapus" icon="pi pi-trash" severity="danger" onClick={handleDelete} loading={loading} />
        </div>
    );

    const itemNameCapitalized = itemName ? itemName.charAt(0).toUpperCase() + itemName.slice(1) : "Item";    return (
        <Dialog header="Konfirmasi Hapus" visible={visible} onHide={onHide} modal style={{ width: "25rem" }} footer={footerContent}>
            <div className="flex flex-column align-items-center text-center gap-4 py-4">
                <i className="pi pi-exclamation-triangle text-red-500 text-6xl" />
                <div>
                    <h3 className="font-bold mb-2">{isBulkDelete ? `Hapus ${selectedItems.length} ${itemNameCapitalized}?` : `Hapus ${itemNameCapitalized} Ini?`}</h3>
                    <p className="text-color-secondary">
                        {isBulkDelete ? (
                            `Anda akan menghapus ${selectedItems.length} ${itemName} yang dipilih.`
                        ) : (
                            <>
                                Anda akan menghapus {itemName} <strong>{itemToDelete?.name ?? "terpilih"}</strong>.
                            </>
                        )}
                        <br />
                        Tindakan ini tidak dapat dibatalkan.
                    </p>
                </div>
            </div>
        </Dialog>
    );
};

export default ConfirmDeleteDialog;
