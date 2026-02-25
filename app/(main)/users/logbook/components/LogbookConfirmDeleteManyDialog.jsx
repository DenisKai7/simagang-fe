"use client";

import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { useState } from "react";
import { useAuth } from "../../../../../layout/context/AuthContext";
import { Message } from "primereact/message";

const LogbookConfirmDeleteManyDialog = ({
    visible,
    onHide,
    selectedLogbooks = [], // Menerima logbook yang sudah difilter (bukan 'validated')
    onDeleteSuccess,
    showToast
}) => {
    const { accessToken } = useAuth();
    const [loading, setLoading] = useState(false);

    const handleDelete = async () => {
        if (selectedLogbooks.length === 0) {
            showToast("warn", "Action Canceled", "No actionable logbooks were selected.");
            onHide();
            return;
        }

        setLoading(true);
        try {
            const idsToDelete = selectedLogbooks.map((log) => log.id);

            const res = await fetch("/api/users/logbook/delete-many", {
                method: "POST",
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ ids: idsToDelete })
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Failed to delete logbooks.");

            showToast("success", "Success", `${selectedLogbooks.length} logbooks have been deleted.`);
            onDeleteSuccess(); // Refresh data on the parent page
            onHide();
        } catch (error) {
            showToast("error", "Failed", error.message);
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
                disabled={selectedLogbooks.length === 0}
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
                        Hapus {selectedLogbooks.length} Logbook?
                    </h3>
                    <p className="text-color-secondary mb-3">
                        Anda akan menghapus <strong>{selectedLogbooks.length}</strong> entri logbook yang dipilih.
                        <br />
                        Aksi ini tidak dapat dibatalkan.
                    </p>

                    {selectedLogbooks.length === 0 && (
                         <Message severity="warn" text="Tidak ada logbook dengan status 'pending' yang dipilih." className="mt-3 w-full" />
                    )}
                </div>
            </div>
        </Dialog>
    );
};

export default LogbookConfirmDeleteManyDialog;
