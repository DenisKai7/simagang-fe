// app/(main)/admin/pendaftaran/components/VerifyManyDialog.jsx
"use client";

import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Tag } from "primereact/tag";
import { Dropdown } from "primereact/dropdown";
import { InputTextarea } from "primereact/inputtextarea";
import { ProgressBar } from "primereact/progressbar";
import { useState, useEffect } from "react";

const VerifyManyDialog = ({
    visible,
    onHide,
    registrations,
    onSuccess,
    showToast,
    accessToken,
    onDetail
}) => {
    const [verifications, setVerifications] = useState([]);
    const [globalVerification, setGlobalVerification] = useState({
        status: "",
        admin_notes: ""
    });
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    // Initialize verifications - hanya yang pending
    useEffect(() => {
        if (registrations && registrations.length > 0) {
            const initialVerifications = registrations.map((reg) => ({
                registration_id: reg.id,
                registration: reg,
                status: "",
                admin_notes: reg.admin_notes || ""
            }));
            setVerifications(initialVerifications);
        }
    }, [registrations]);

    // Apply global settings to all verifications
    const applyGlobalSettings = () => {
        if (!globalVerification.status) {
            showToast("warn", "Warning", "Pilih status terlebih dahulu");
            return;
        }

        setVerifications((prev) =>
            prev.map((verification) => ({
                ...verification,
                status: globalVerification.status,
                admin_notes: globalVerification.admin_notes || verification.admin_notes
            }))
        );

        showToast("info", "Applied", "Pengaturan global diterapkan ke semua pendaftaran");
    };

    // Update individual verification
    const updateVerification = (registrationId, field, value) => {
        setVerifications((prev) => prev.map((verification) => (verification.registration_id === registrationId ? { ...verification, [field]: value } : verification)));
    };

    // Validate verifications
    const validateVerifications = () => {
        return verifications.every((verification) => verification.status);
    };


    // Submit bulk verification
    const handleSubmit = async () => {
        setSubmitted(true);

        if (!validateVerifications()) {
            showToast("error", "Error", "Semua pendaftaran harus memiliki status yang dipilih");
            return;
        }

        setLoading(true);
        try {
            const verificationData = verifications.map(({ registration_id, status, admin_notes }) => ({
                id: registration_id,
                status,
                admin_notes: admin_notes || ""
            }));

            const res = await fetch("/api/admin/pendaftaran/verify-many", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${accessToken}`
                },
                body: JSON.stringify({ ids: verificationData })
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Gagal memverifikasi pendaftaran");

            showToast("success", "Berhasil", `${verifications.length} pendaftaran berhasil diverifikasi`);

            onSuccess();
            onHide();
        } catch (err) {
            showToast("error", "Error", err.message);
        } finally {
            setLoading(false);
        }
    };

    const statusOptions = [
        { label: "Approved (Diterima)", value: "approved" },
        { label: "Rejected (Ditolak)", value: "rejected" }
    ];

    // Templates for DataTable
    const registrationTemplate = (rowData) => (
        <div>
            <div className="font-medium mb-1">{rowData.registration.user_name}</div>
            <div className="text-m text-gray-500">{rowData.registration.institution_name || "N/A"}</div>
        </div>
    );

    const currentStatusTemplate = (rowData) => {
        return <Tag value="Pending" severity="warning" />;
    };

    const statusDropdownTemplate = (rowData) => <Dropdown value={rowData.status} options={statusOptions} onChange={(e) => updateVerification(rowData.registration_id, "status", e.value)} placeholder="Pilih status" className="w-full" />;

    const notesTemplate = (rowData) => <InputTextarea value={rowData.admin_notes} onChange={(e) => updateVerification(rowData.registration_id, "admin_notes", e.target.value)} placeholder="Catatan admin" rows={2} className="w-full" />;

    const verifiedCount = verifications.filter((v) => v.status).length;
    const totalCount = verifications.length;
    const progressPercentage = totalCount > 0 ? (verifiedCount / totalCount) * 100 : 0;

    const footerContent = (
        <div className="flex justify-content-between align-items-center">
            <div className="flex align-items-center gap-2">
                <span className="text-sm">Progress:</span>
                <ProgressBar value={progressPercentage} style={{ width: "100px" }} className="h-1rem" />
                <span className="text-sm">
                    {verifiedCount}/{totalCount}
                </span>
            </div>
            <div className="flex gap-2">
                <Button label="Batal" icon="pi pi-times" onClick={onHide} className="p-button-text" disabled={loading} />
                <Button label={`Verifikasi ${totalCount} Pendaftaran`} icon="pi pi-check" onClick={handleSubmit} loading={loading} disabled={loading || verifiedCount === 0} />
            </div>
        </div>
    );

    return (
        <Dialog header="Verifikasi Massal Pendaftaran" visible={visible} style={{ width: "90vw", height: "80vh" }} onHide={onHide} modal maximizable footer={footerContent}>
            {verifications.length === 0 ? (
                <div className="flex justify-content-center align-items-center" style={{ height: "200px" }}>
                    <div className="text-center">
                        <i className="pi pi-check-circle text-3xl text-green-500 mb-2" />
                        <p className="text-gray-600">Tidak ada pendaftaran pending yang dipilih.</p>
                    </div>
                </div>
            ) : (
                <>
                    {/* Global Settings */}
                    <div className="mb-4 p-3 border-1 border-blue-300 border-round bg-blue-50">
                        <div className="flex justify-content-between align-items-center mb-3">
                            <h5 className="mt-0 mb-0 text-blue-800">Pengaturan Global</h5>
                            <div className="flex gap-2">
                                <Button label="Terapkan ke Semua" icon="pi pi-copy" size="small" onClick={applyGlobalSettings} />
                            </div>
                        </div>

                        <div className="grid">
                            <div className="col-12 md:col-6">
                                <label className="block text-sm font-medium mb-1">Status</label>
                                <Dropdown
                                    value={globalVerification.status}
                                    options={statusOptions}
                                    onChange={(e) =>
                                        setGlobalVerification((prev) => ({
                                            ...prev,
                                            status: e.value
                                        }))
                                    }
                                    placeholder="Pilih status"
                                    className="w-full"
                                />
                            </div>
                            <div className="col-12 md:col-6">
                                <label className="block text-sm font-medium mb-1">Catatan Admin (opsional)</label>
                                <InputTextarea
                                    value={globalVerification.admin_notes}
                                    onChange={(e) =>
                                        setGlobalVerification((prev) => ({
                                            ...prev,
                                            admin_notes: e.target.value
                                        }))
                                    }
                                    placeholder="Catatan untuk semua pendaftaran"
                                    rows={1}
                                    className="w-full"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Verification Table */}
                    <DataTable value={verifications} scrollable scrollHeight="400px" className="border-round" emptyMessage="Tidak ada pendaftaran yang perlu diverifikasi">
                        <Column header="Pendaftaran" body={registrationTemplate} style={{ minWidth: "200px" }} />
                        <Column header="Status Saat Ini" body={currentStatusTemplate} style={{ minWidth: "120px" }} />
                        <Column header="Status Baru" body={statusDropdownTemplate} style={{ minWidth: "150px" }} />
                        <Column header="Catatan Admin (opsional)" body={notesTemplate} style={{ minWidth: "250px" }} />
                    </DataTable>
                </>
            )}
        </Dialog>
    );
};

export default VerifyManyDialog;
