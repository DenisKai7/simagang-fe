"use client";

import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { useState } from "react";
import { useAuth } from "../../../../../layout/context/AuthContext";

const DeleteManyInstitutionsDialog = ({
    visible,
    onHide,
    selectedInstitutions = [],
    onDeleteSuccess,
    showToast
}) => {
    const { accessToken } = useAuth();
    const [loading, setLoading] = useState(false);

    const handleDelete = async () => {
        if (selectedInstitutions.length === 0) {
            showToast("warn", "Aksi Dibatalkan", "Tidak ada institusi yang dipilih.");
            onHide();
            return;
        }

        setLoading(true);
        try {
            const res = await fetch("/api/admin/institutions/delete-many", {
                method: "POST",
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    ids: selectedInstitutions.map((institution) => institution.id)
                })
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Gagal menghapus institusi.");

            showToast("success", "Berhasil", `${selectedInstitutions.length} institusi berhasil dihapus.`);
            onDeleteSuccess();
            onHide();
        } catch (error) {
            showToast("error", "Gagal", error.message);
        } finally {
            setLoading(false);
        }
    };

    const footerContent = (
        <div className="flex justify-content-end gap-2">
            <Button
                label="Batal"
                icon="pi pi-times"
                severity="secondary"
                outlined
                onClick={onHide}
                disabled={loading}
            />
            <Button
                label={`Ya, Hapus ${selectedInstitutions.length} Data`}
                icon="pi pi-trash"
                severity="danger"
                onClick={handleDelete}
                loading={loading}
                disabled={selectedInstitutions.length === 0}
            />
        </div>
    );

    return (
        <Dialog
            header="Konfirmasi Hapus Massal"
            visible={visible}
            onHide={onHide}
            modal
            style={{ width: "32rem" }}
            footer={footerContent}
        >
            <div className="flex flex-column align-items-center text-center gap-4 py-4">
                <i className="pi pi-exclamation-triangle text-red-500 text-6xl" />

                <div>
                    <h3 className="font-bold mb-2">
                        Hapus {selectedInstitutions.length} Institusi Terpilih?
                    </h3>
                    <p className="text-color-secondary mb-3">
                        Semua institusi yang dipilih akan dihapus. Aksi ini tidak dapat dibatalkan.
                    </p>

                    {/* Menampilkan ringkasan data yang akan diproses */}
                    <div className="text-left w-full p-3 border-1 surface-border border-round">
                        <ul className="list-none p-0 m-0">
                            <li className="flex justify-content-between">
                                <span>Total Institusi Dipilih:</span>
                                <strong>{selectedInstitutions.length}</strong>
                            </li>
                            <li className="flex justify-content-between text-red-600">
                                <span>Akan Dihapus:</span>
                                <strong>{selectedInstitutions.length}</strong>
                            </li>
                        </ul>
                    </div>

                    {selectedInstitutions.length > 0 && (
                        <div className="text-left w-full mt-3 p-3 border-1 surface-border border-round max-h-10rem overflow-auto">
                            <p className="font-bold mb-2">Daftar institusi yang akan dihapus:</p>
                            <ul className="list-none p-0 m-0">
                                {selectedInstitutions.map((institution, index) => (
                                    <li key={institution.id} className="mb-1 text-sm">
                                        {index + 1}. {institution.name} ({institution.type})
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            </div>
        </Dialog>
    );
};

export default DeleteManyInstitutionsDialog;
