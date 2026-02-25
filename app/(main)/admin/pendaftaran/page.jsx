"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Toast } from "primereact/toast";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { Divider } from "primereact/divider";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import dynamic from "next/dynamic";
import { useAuth } from "../../../../layout/context/AuthContext";

// Import semua komponen dialog yang diperlukan
import PendaftaranTable from "./components/PendaftaranTable";
import DetailPendaftaranDialog from "./components/DetailPendaftaranDialog";
import VerifyManyDialog from "./components/VerifyManyDialog";
import DeleteManyRegistrationsDialog from "./components/DeleteManyRegistrationsDialog";
import UpdateStatusMagangDialog from "./components/UpdateStatusMagangDialog";
import ConfirmDeleteDialog from "./components/ConfirmDeleteDialog";

// Komponen Ekspor
const AdjustPrintMarginLaporan = dynamic(() => import("../../Export/adjustPrintMarginLaporan"), { ssr: false });
const PDFViewer = dynamic(() => import("../../Export/PDFViewer"), { ssr: false });

const RegistrationPage = () => {
    // --- Refs & Context ---
    const toast = useRef(null);
    const { accessToken, loading: authLoading } = useAuth();

    // --- State Utama ---
    const [registrations, setRegistrations] = useState([]);
    const [pageLoading, setPageLoading] = useState(true);
    const [selectedRegistrations, setSelectedRegistrations] = useState([]);
    const [searchText, setSearchText] = useState("");
    const [debouncedSearchText, setDebouncedSearchText] = useState("");    // --- State untuk Kontrol Semua Dialog ---
    const [dialogs, setDialogs] = useState({
        detail: false,
        verifyMany: false,
        deleteMany: false,
        updateStatus: false,
        deleteSingle: false,
        adjustPrint: false,
        pdfPreview: false
    });
    const [selectedRegistration, setSelectedRegistration] = useState(null);

    // --- State untuk Ekspor ---
    const [adjustDialog, setAdjustDialog] = useState(false);
    const [jsPdfPreviewOpen, setJsPdfPreviewOpen] = useState(false);
    const [pdfUrl, setPdfUrl] = useState("");
    const [fileName, setFileName] = useState("Pendaftaran");
    const [printConfig, setPrintConfig] = useState({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        marginLeft: 10,
        marginRight: 10,
        marginTop: 10,
        marginBottom: 10
    });

    const [columnOptions] = useState([
    { field: "user_name", header: "Nama", visible: true },
    { field: "institution_name", header: "Institusi", visible: true },
    { field: "created_at", header: "Tanggal", visible: true },
    { field: "status", header: "Status Pendaftaran", visible: true },
    { field: "status_magang", header: "Status Magang", visible: true },
    ]);

    const pendingRegistrations = useMemo(() => selectedRegistrations.filter(reg => reg.status === "pending"), [selectedRegistrations]);
    const approvedRegistrations = useMemo(() => selectedRegistrations.filter( reg => reg.status === "approved" && reg.status_magang === "dalam_magang"), [selectedRegistrations]);
    const rejectedRegistrations = useMemo(() => selectedRegistrations.filter(reg => reg.status === "rejected"), [selectedRegistrations]);

    // --- Callbacks & Helper Functions ---
    const showToast = useCallback((severity, summary, detail) => {
        toast.current?.show({ severity, summary, detail, life: 3000 });
    }, []);

    const fetchRegistrations = useCallback(async () => {
        if (!accessToken) return;
        setPageLoading(true);
        setSelectedRegistrations([]);
        try {
            const url = new URL("/api/admin/pendaftaran", window.location.origin);
            if (debouncedSearchText) url.searchParams.append("search", debouncedSearchText);
            const res = await fetch(url, { headers: { Authorization: `Bearer ${accessToken}` } });
            const body = await res.json();
            if (!res.ok) throw new Error(body.message || "Gagal mengambil data pendaftaran");
            setRegistrations(body.data.applications || []);
        } catch (err) {
            showToast("error", "Error", err.message);
        } finally {
            setPageLoading(false);
        }
    }, [accessToken, debouncedSearchText, showToast]);

    // --- Effect Hooks ---
    useEffect(() => {
        const timerId = setTimeout(() => setDebouncedSearchText(searchText), 500);
        return () => clearTimeout(timerId);
    }, [searchText]);

    useEffect(() => {
        if (!authLoading) fetchRegistrations();
    }, [authLoading, fetchRegistrations]);

    // --- Event Handlers ---
    const handleActionSuccess = () => {
        fetchRegistrations();
        setSelectedRegistrations([]); // Selalu reset seleksi setelah aksi sukses
    };

    const handleDetail = (registration) => {
        setSelectedRegistration(registration);
        setDialogs(prev => ({ ...prev, detail: true }));
    };    const handleDelete = (registration) => {
        if (registration.status !== 'rejected') {
            showToast('warn', 'Aksi Dibatalkan', 'Hanya pendaftaran dengan status "Rejected" yang bisa dihapus.');
            return;
        }
        setSelectedRegistration(registration);
        setDialogs(prev => ({ ...prev, deleteSingle: true }));
    };

    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        return new Date(dateString).toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const formatStatus = (status) => {
        return { pending: "Pending", approved: "Disetujui", rejected: "Ditolak" }[status] || status;
    };

    const exportExcel = async () => {
        if (!registrations.length) return showToast("warn", "Peringatan", "Tidak ada data untuk diekspor");

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet("Pendaftaran");
        const visibleColumns = columnOptions.filter((col) => col.visible);
        worksheet.addRow(visibleColumns.map((col) => col.header));

        registrations.forEach((reg) => {
            const rowData = visibleColumns.map((col) => {
                if (col.field === "created_at") return formatDate(reg[col.field]);
                if (col.field === "status") return formatStatus(reg[col.field]);
                return reg[col.field] || "";
            });
            worksheet.addRow(rowData);
        });

        worksheet.getRow(1).font = { bold: true };
        worksheet.columns.forEach((col) => {
            col.width = 25;
        });

        const buffer = await workbook.xlsx.writeBuffer();
        saveAs(new Blob([buffer]), `${fileName}_${new Date().toISOString().slice(0, 10)}.xlsx`);
        showToast("success", "Sukses", "Data berhasil diekspor ke Excel");
    };

    const exportPdf = (config = null) => {
        if (!registrations.length) {
            showToast("warn", "Peringatan", "Tidak ada data untuk dicetak");
            return;
        }
        const currentConfig = config || printConfig;
        const doc = new jsPDF(currentConfig);
        const visibleColumns = columnOptions.filter((col) => col.visible);
        const headers = visibleColumns.map((col) => col.header);
        const data = registrations.map((registration) =>
            visibleColumns.map((col) => {
                if (col.field === "created_at") return formatDate(registration[col.field]);
                if (col.field === "status") return formatStatus(registration[col.field]);
                return registration[col.field] || "";
            })
        );

        doc.text("Laporan Pendaftaran", currentConfig.marginLeft, currentConfig.marginTop);
        autoTable(doc, {
            startY: currentConfig.marginTop + 10,
            head: [headers],
            body: data,
            margin: { left: currentConfig.marginLeft, right: currentConfig.marginRight }
        });

        const pdfBlob = doc.output("blob");
        const url = URL.createObjectURL(pdfBlob);
        setPdfUrl(url);
        setJsPdfPreviewOpen(true);
    };

    const handleAdjust = (newConfig) => {
        setPrintConfig(newConfig);
        exportPdf(newConfig);
    };

    return (        <div className="card shadow-2">
            <Toast ref={toast} />

            <div className="flex justify-content-between items-start mb-4">
                <div>
                    <h3 className="text-2xl font-semibold">Manajemen Pendaftaran</h3>
                    <p className="text-sm text-gray-500">Kelola pendaftaran magang di sistem.</p>
                </div>
            </div>

            <div className="flex flex-row flex-wrap items-center gap-2 mb-4">
                <Button size="small" label="Export" icon="pi pi-file-export" outlined onClick={exportExcel} />
                <Button size="small" label="Print" icon="pi pi-print" outlined onClick={() => setAdjustDialog(true)} />
                <Divider layout="vertical" />
                <Button size="small" label={`Verify (${pendingRegistrations.length})`} icon="pi pi-check" severity="success" outlined onClick={() => setDialogs(prev => ({ ...prev, verifyMany: true }))} disabled={pendingRegistrations.length === 0} />
                <Button size="small" label={`Update Status (${approvedRegistrations.length})`} icon="pi pi-sync" severity="info" outlined onClick={() => setDialogs(prev => ({ ...prev, updateStatus: true }))} disabled={approvedRegistrations.length === 0} />
                <Button size="small" label={`Delete (${rejectedRegistrations.length})`} icon="pi pi-trash" severity="danger" outlined onClick={() => setDialogs(prev => ({ ...prev, deleteMany: true }))} disabled={rejectedRegistrations.length === 0} />
                <Divider layout="vertical" />
                <Button size="small" label="Refresh" icon="pi pi-refresh" outlined onClick={fetchRegistrations} loading={pageLoading} />
            </div>

            <PendaftaranTable
                registrations={registrations}
                loading={pageLoading}
                selectedRegistrations={selectedRegistrations}
                onSelectionChange={setSelectedRegistrations}
                onDetail={handleDetail}
                onDelete={handleDelete}
                onSearch={setSearchText}
                searchText={searchText}
            />

            {/* Kumpulan Semua Dialog */}
            <DetailPendaftaranDialog
                visible={dialogs.detail}
                onHide={() => setDialogs(prev => ({ ...prev, detail: false }))}
                registration={selectedRegistration}
            />
            <VerifyManyDialog
                visible={dialogs.verifyMany}
                onHide={() => setDialogs(prev => ({ ...prev, verifyMany: false }))}
                registrations={pendingRegistrations}
                onSuccess={handleActionSuccess}
                showToast={showToast}
                accessToken={accessToken}
                onDetail={handleDetail}
            />
            <UpdateStatusMagangDialog
                visible={dialogs.updateStatus}
                onHide={() => setDialogs(prev => ({ ...prev, updateStatus: false }))}
                registrations={approvedRegistrations}
                onSuccess={handleActionSuccess}
                showToast={showToast}
                accessToken={accessToken}
            />            <DeleteManyRegistrationsDialog
                visible={dialogs.deleteMany}
                onHide={() => setDialogs(prev => ({ ...prev, deleteMany: false }))}
                selectedRegistrations={selectedRegistrations}
                onDeleteSuccess={handleActionSuccess}
                showToast={showToast}
            />            <ConfirmDeleteDialog
                visible={dialogs.deleteSingle}
                onHide={() => {
                    setDialogs(prev => ({ ...prev, deleteSingle: false }));
                    setSelectedRegistration(null);
                }}
                itemToDelete={selectedRegistration}
                onDeleteSuccess={handleActionSuccess}
                showToast={showToast}
            />

            <AdjustPrintMarginLaporan
                key={adjustDialog ? "open" : "closed"}
                adjustDialog={adjustDialog}
                setAdjustDialog={setAdjustDialog}
                handleAdjust={handleAdjust}
                excel={exportExcel}
                columnOptions={columnOptions}
                printConfig={printConfig}
                setPrintConfig={setPrintConfig}
            />

            <Dialog visible={jsPdfPreviewOpen} onHide={() => setJsPdfPreviewOpen(false)} modal style={{ width: "90vw", height: "90vh" }} header="Pratinjau PDF">
                <PDFViewer pdfUrl={pdfUrl} fileName={fileName} />
            </Dialog>
        </div>
    );
};

export default RegistrationPage;
