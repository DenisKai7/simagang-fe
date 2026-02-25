"use client";

import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Tag } from "primereact/tag";
import { Dropdown } from "primereact/dropdown";
import { InputTextarea } from "primereact/inputtextarea";
import { ProgressBar } from "primereact/progressbar";
import { useState, useEffect, useMemo } from "react";

const ValidateLogbooksDialog = ({
    visible,
    onHide,
    logbooksToValidate,
    onSuccess,
    showToast,
    accessToken
}) => {
    const [validations, setValidations] = useState([]);
    const [globalSettings, setGlobalSettings] = useState({
        status: "",
        admin_feedback: ""
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (visible && logbooksToValidate?.length > 0) {
            const pendingLogbooks = logbooksToValidate.filter(l => l.status === 'pending');
            if (pendingLogbooks.length < logbooksToValidate.length) {
                showToast("warn", "Info", "Beberapa logbook yang sudah diproses diabaikan.");
            }
            setValidations(pendingLogbooks.map((logbook) => ({
                id: logbook.id,
                logbookData: logbook,
                status: "",
                admin_feedback: logbook.admin_feedback || ""
            })));
        } else {
            setValidations([]);
        }
    }, [visible, logbooksToValidate, showToast]);

    const handleGlobalStatusChange = (e) => {
        const newStatus = e.value;
        setGlobalSettings(prev => {
            // Jika status baru adalah 'validated', kosongkan feedback
            const newFeedback = newStatus === 'validated' ? '' : prev.admin_feedback;
            return {
                status: newStatus,
                admin_feedback: newFeedback
            };
        });
    };

    const applyGlobalSettings = () => {
        if (!globalSettings.status) {
            showToast("warn", "Peringatan", "Pilih status global terlebih dahulu.");
            return;
        }
        setValidations((prev) =>
            prev.map((v) => ({
                ...v,
                status: globalSettings.status,
                admin_feedback: globalSettings.status === 'rejected'
                    ? globalSettings.admin_feedback || v.admin_feedback
                    : '' // Kosongkan feedback jika statusnya 'validated'
            }))
        );
        showToast("info", "Berhasil", "Pengaturan global diterapkan.");
    };

    const updateValidation = (id, field, value) => {
        setValidations((prev) =>
            prev.map((v) => {
                if (v.id === id) {
                    const updatedValidation = { ...v, [field]: value };
                    // Jika status diubah menjadi 'validated', kosongkan feedback untuk item tersebut
                    if (field === 'status' && value === 'validated') {
                        updatedValidation.admin_feedback = '';
                    }
                    return updatedValidation;
                }
                return v;
            })
        );
    };


    // 4. Logika saat tombol submit ditekan
    const handleSubmit = async () => {
        const incompleteValidation = validations.find(v => !v.status);
        if (incompleteValidation) {
            showToast("error", "Gagal", "Semua logbook harus memiliki status (Validated/Rejected).");
            return;
        }

        setLoading(true);
        try {
            const payload = validations.map(({ id, status, admin_feedback }) => ({
                id,
                status,
                admin_feedback: admin_feedback || null
            }));

            // Menggunakan satu endpoint untuk bulk, yang juga bisa menangani satu item
            const res = await fetch("/api/admin/logbook/validate-many", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    'Authorization': `Bearer ${accessToken}`
                },
                body: JSON.stringify({ ids: payload })
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Gagal melakukan validasi");

            showToast("success", "Berhasil", `${validations.length} logbook berhasil diproses.`);
            onSuccess(); // Panggil callback sukses
            onHide();
        } catch (error) {
            showToast("error", "Gagal", error.message);
        } finally {
            setLoading(false);
        }
    };

    // Opsi untuk dropdown status
    const statusOptions = [
        { label: "Validated (Diterima)", value: "validated" },
        { label: "Rejected (Ditolak)", value: "rejected" }
    ];

    // -- TEMPLATE UNTUK KOLOM DATATABLE --
    const logbookTemplate = (rowData) => (
        <div>
            <div className="font-medium">{rowData.logbookData.user_name}</div>
            <div className="text-sm text-gray-500">{new Date(rowData.logbookData.tanggal).toLocaleDateString("id-ID", { day: '2-digit', month: 'long', year: 'numeric' })}</div>
        </div>
    );

    const statusDropdownTemplate = (rowData) => (
        <Dropdown
            value={rowData.status}
            options={statusOptions}
            onChange={(e) => updateValidation(rowData.id, "status", e.value)}
            placeholder="Pilih status"
            className="w-full"
        />
    );

    // Feedback textarea hanya muncul jika status 'rejected'
    const feedbackTemplate = (rowData) => {
        if (rowData.status === 'rejected') {
            return (
                <InputTextarea
                    value={rowData.admin_feedback}
                    onChange={(e) => updateValidation(rowData.id, "admin_feedback", e.target.value)}
                    placeholder="Alasan penolakan (opsional)"
                    rows={1}
                    className="w-full"
                    autoResize
                />
            );
        }
        return <span className="text-gray-400">-</span>;
    };

    // -- Progress Bar & Footer --
    const processedCount = useMemo(() => validations.filter((v) => v.status).length, [validations]);
    const totalCount = validations.length;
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
                <Button label={`Konfirmasi ${totalCount} Logbook`} icon="pi pi-check" onClick={handleSubmit} loading={loading} disabled={loading || processedCount === 0} />
            </div>
        </div>
    );

    return (
        <Dialog header={`Validasi ${totalCount} Logbook`} visible={visible} style={{ width: "75vw" }} onHide={onHide} modal footer={footerContent}>
            {validations.length === 0 ? (
                <div className="text-center p-4">
                    <i className="pi pi-info-circle text-3xl text-blue-500 mb-2" />
                    <p className="text-gray-600">Tidak ada logbook dengan status &#39;pending&#39; yang dipilih.</p>
                </div>
            ) : (
                <>
                    {/* Global Settings Panel */}
                    <div className="mb-4 p-3 border-1 border-gray-300 border-round bg-gray-50">
                        <h5 className="mt-0 mb-3 font-semibold">Pengaturan Global (Terapkan ke Semua)</h5>
                        <div className="grid formgrid align-items-end">
                            <div className="field col-12 md:col-4">
                                <label className="block text-sm font-medium mb-1">Status</label>
                                <Dropdown
                                    value={globalSettings.status}
                                    options={statusOptions}
                                    onChange={handleGlobalStatusChange}
                                    placeholder="Pilih status"
                                    className="w-full"
                                />
                            </div>
                            <div className="field col-12 md:col-6">
                                <label className="block text-sm font-medium mb-1">Feedback</label>
                                <InputTextarea
                                    value={globalSettings.admin_feedback}
                                    onChange={(e) => setGlobalSettings(prev => ({...prev, admin_feedback: e.target.value}))}
                                    placeholder="Catatan untuk semua (jika ditolak)"
                                    rows={1}
                                    className="w-full"
                                    disabled={globalSettings.status === 'validated' || !globalSettings.status}
                                />
                            </div>
                            <div className="col-12 md:col-2">
                                <Button label="Terapkan" icon="pi pi-check" className="w-full" onClick={applyGlobalSettings} />
                            </div>
                        </div>
                    </div>

                    {/* Validation Table */}
                    <DataTable value={validations} scrollable scrollHeight="400px" emptyMessage="Tidak ada logbook untuk divalidasi.">
                        <Column header="Logbook" body={logbookTemplate} style={{ minWidth: "200px" }} />
                        <Column header="Status Saat Ini" body={() => <Tag value="Pending" severity="warning" />} style={{ width: "150px" }} />
                        <Column header="Status Baru" body={statusDropdownTemplate} style={{ width: "200px" }} />
                        <Column header="Feedback (Jika Ditolak)" body={feedbackTemplate} style={{ minWidth: "250px" }} />
                    </DataTable>
                </>
            )}
        </Dialog>
    );
};

export default ValidateLogbooksDialog;
