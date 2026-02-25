"use client";

import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Tag } from "primereact/tag";
import { Dropdown } from "primereact/dropdown";
import { ProgressBar } from "primereact/progressbar";
import { useState, useEffect, useMemo } from "react";

const UpdateStatusMagangDialog = ({
    visible,
    onHide,
    registrations, // Menerima pendaftaran yang sudah 'approved'
    onSuccess,
    showToast,
    accessToken,
}) => {
    const [statusUpdates, setStatusUpdates] = useState([]);
    const [globalStatus, setGlobalStatus] = useState("");
    const [loading, setLoading] = useState(false);

    // Opsi untuk dropdown status magang
    const statusMagangOptions = [
        { label: "Dalam Magang", value: "dalam_magang" },
        { label: "Lulus", value: "lulus" },
        { label: "Tidak Lulus", value: "tidak_lulus" },
    ];

    // Inisialisasi data saat dialog dibuka
    useEffect(() => {
        if (visible && registrations?.length > 0) {
            // Komponen ini hanya boleh memproses pendaftaran yang sudah disetujui
            const approvedRegistrations = registrations.filter(reg => reg.status === 'approved');

            setStatusUpdates(approvedRegistrations.map((reg) => ({
                id: reg.id,
                registrationData: reg,
                status_magang: "", // Status magang baru yang akan diisi admin
            })));
        } else {
            setStatusUpdates([]); // Reset jika tidak ada data
        }
    }, [visible, registrations]);

    // Terapkan status global ke semua item
    const applyGlobalSettings = () => {
        if (!globalStatus) {
            showToast("warn", "Peringatan", "Pilih status magang terlebih dahulu.");
            return;
        }
        setStatusUpdates((prev) =>
            prev.map((update) => ({
                ...update,
                status_magang: globalStatus,
            }))
        );
        showToast("info", "Berhasil", "Status global diterapkan ke semua pendaftaran.");
    };

    // Perbarui satu item secara individual
    const updateSingleStatus = (id, value) => {
        setStatusUpdates((prev) =>
            prev.map((update) => (update.id === id ? { ...update, status_magang: value } : update))
        );
    };

    // Kirim data ke API
    const handleSubmit = async () => {
        const incompleteUpdate = statusUpdates.find(u => !u.status_magang);
        if (incompleteUpdate) {
            showToast("error", "Gagal", "Semua pendaftaran harus memiliki status magang baru.");
            return;
        }

        setLoading(true);
        try {
            const payload = statusUpdates.map(({ id, status_magang }) => ({
                id,
                status_magang,
            }));

            const res = await fetch("/api/admin/pendaftaran/status-magang-many", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    'Authorization': `Bearer ${accessToken}`
                },
                body: JSON.stringify({ ids: payload })
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Gagal memperbarui status magang.");

            showToast("success", "Berhasil", `${statusUpdates.length} status magang berhasil diperbarui.`);
            onSuccess();
            onHide();
        } catch (error) {
            showToast("error", "Gagal", error.message);
        } finally {
            setLoading(false);
        }
    };

    // --- Template untuk Kolom DataTable ---
    const registrationTemplate = (rowData) => (
        <div>
            <div className="font-medium">{rowData.registrationData.user_name}</div>
            <div className="text-sm text-gray-500">{rowData.registrationData.institution_name || "N/A"}</div>
        </div>
    );

    const currentStatusMagangTemplate = (rowData) => {
        const statusMap = {
            belum_mulai: { text: "Belum Mulai", severity: "secondary" },
            dalam_magang: { text: "Dalam Magang", severity: "info" },
            lulus: { text: "Lulus", severity: "success" },
            tidak_lulus: { text: "Tidak Lulus", severity: "danger" },
        };
        const currentStatus = statusMap[rowData.registrationData.status_magang || 'belum_mulai'];
        return <Tag value={currentStatus.text} severity={currentStatus.severity} />;
    };

    const newStatusDropdownTemplate = (rowData) => (
        <Dropdown
            value={rowData.status_magang}
            options={statusMagangOptions}
            onChange={(e) => updateSingleStatus(rowData.id, e.value)}
            placeholder="Pilih status baru"
            className="w-full"
        />
    );

    // Progress Bar & Footer
    const processedCount = useMemo(() => statusUpdates.filter((u) => u.status_magang).length, [statusUpdates]);
    const totalCount = statusUpdates.length;
    const progressPercentage = totalCount > 0 ? (processedCount / totalCount) * 100 : 0;

    const footerContent = (
        <div className="flex justify-content-between align-items-center">
            <div className="flex align-items-center gap-2">
                <span className="text-sm">Progress:</span>
                <ProgressBar value={progressPercentage} style={{ width: "100px" }} className="h-1rem" />
                <span className="text-sm">{processedCount}/{totalCount}</span>
            </div>
            <div className="flex gap-2">
                <Button label="Batal" icon="pi pi-times" onClick={onHide} className="p-button-text" disabled={loading} />
                <Button label={`Update ${totalCount} Status`} icon="pi pi-check" onClick={handleSubmit} loading={loading} disabled={loading || processedCount === 0} />
            </div>
        </div>
    );

    return (
        <Dialog header="Update Status Magang Massal" visible={visible} style={{ width: "70vw" }} onHide={onHide} modal footer={footerContent}>
            {statusUpdates.length === 0 ? (
                 <div className="text-center p-4">
                    <i className="pi pi-info-circle text-3xl text-blue-500 mb-2" />
                    <p className="text-gray-600">Tidak ada pendaftaran berstatus &quot;Approved&quot; yang dipilih.</p>
                 </div>
            ) : (
                <>
                    {/* Global Settings Panel */}
                    <div className="mb-4 p-3 border-1 border-gray-300 border-round bg-gray-50">
                        <div className="flex flex-wrap justify-content-between align-items-center gap-2">
                             <h5 className="mt-0 mb-0 font-semibold">Pengaturan Global</h5>
                             <div className="flex align-items-center gap-2">
                                <Dropdown value={globalStatus} options={statusMagangOptions} onChange={(e) => setGlobalStatus(e.value)} placeholder="Pilih status magang" className="w-full md:w-15rem" />
                                <Button label="Terapkan" icon="pi pi-check" onClick={applyGlobalSettings} />
                             </div>
                        </div>
                    </div>

                    {/* Tabel */}
                    <DataTable value={statusUpdates} scrollable scrollHeight="400px">
                        <Column header="Pendaftar" body={registrationTemplate} style={{ minWidth: "200px" }} />
                        <Column header="Status Magang Saat Ini" body={currentStatusMagangTemplate} style={{ width: "200px" }} />
                        <Column header="Status Magang Baru" body={newStatusDropdownTemplate} style={{ width: "250px" }} />
                    </DataTable>
                </>
            )}
        </Dialog>
    );
};

export default UpdateStatusMagangDialog;
