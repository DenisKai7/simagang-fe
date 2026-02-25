"use client";

import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { useState, useMemo } from "react";
import { useAuth } from "../../../../../layout/context/AuthContext";
import { Message } from "primereact/message";

const DeleteManyRegistrationsDialog = ({
    visible,
    onHide,
    selectedRegistrations = [], // Menerima pendaftaran yang dipilih
    onDeleteSuccess,
    showToast
}) => {
    const { accessToken } = useAuth();
    const [loading, setLoading] = useState(false);

    // --- PERBAIKAN 1: Filter pendaftaran yang hanya berstatus 'rejected' ---
    const registrationsToDelete = useMemo(() =>
        selectedRegistrations.filter(reg => reg.status === 'rejected'),
        [selectedRegistrations]
    );

    const ignoredCount = selectedRegistrations.length - registrationsToDelete.length;

    const handleDelete = async () => {
        if (registrationsToDelete.length === 0) {
            showToast("warn", "Aksi Dibatalkan", "Tidak ada pendaftaran berstatus 'rejected' yang dipilih.");
            onHide();
            return;
        }

        setLoading(true);
        try {
            const res = await fetch("/api/admin/pendaftaran/delete-many", { // <-- Endpoint diubah
                method: "POST", // Metode POST untuk mengirim body dengan banyak ID
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    ids: registrationsToDelete.map((reg) => reg.id) // Kirim ID yang sudah difilter
                })
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Gagal menghapus pendaftaran.");

            showToast("success", "Berhasil", `${registrationsToDelete.length} pendaftaran berhasil dihapus.`);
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
                label={`Ya, Hapus ${registrationsToDelete.length} Data`}
                icon="pi pi-trash"
                severity="danger"
                onClick={handleDelete}
                loading={loading}
                // Tombol dinonaktifkan jika tidak ada data yang valid untuk dihapus
                disabled={registrationsToDelete.length === 0}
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
                        Hapus {selectedRegistrations.length} Pendaftaran Terpilih?
                    </h3>
                    <p className="text-color-secondary mb-3">
                        Hanya pendaftaran dengan status <strong>&quot;Rejected&quot;</strong> yang akan dihapus. Aksi ini tidak dapat dibatalkan.
                    </p>

                    {/* Menampilkan ringkasan data yang akan diproses */}
                    <div className="text-left w-full p-3 border-1 surface-border border-round">
                        <ul className="list-none p-0 m-0">
                            <li className="flex justify-content-between">
                                <span>Total Pendaftaran Dipilih:</span>
                                <strong>{selectedRegistrations.length}</strong>
                            </li>
                            <li className="flex justify-content-between text-green-600">
                                <span>Akan Dihapus (Status Rejected):</span>
                                <strong>{registrationsToDelete.length}</strong>
                            </li>
                            <li className="flex justify-content-between text-yellow-600">
                                <span>Akan Diabaikan (Status Lain):</span>
                                <strong>{ignoredCount}</strong>
                            </li>
                        </ul>
                    </div>

                    {ignoredCount > 0 && (
                        <Message severity="warn" text="Beberapa pendaftaran yang dipilih akan diabaikan karena statusnya bukan &quot;Rejected&quot;." className="mt-3 w-full" />
                    )}
                </div>
            </div>
        </Dialog>
    );
};

export default DeleteManyRegistrationsDialog;
