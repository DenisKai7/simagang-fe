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

// Komponen Ekspor
const AdjustPrintMarginLaporan = dynamic(() => import("../../Export/adjustPrintMarginLaporan"), { ssr: false });
const PDFViewer = dynamic(() => import("../../Export/PDFViewer"), { ssr: false });

// Import components
import InstitutionsTable from "./components/InstitutionsTable";
import DetailInstitutionDialog from "./components/DetailInstitutionDialog";
import DeleteManyInstitutionsDialog from "./components/DeleteManyInstitutionsDialog";
import ConfirmDeleteDialog from "./components/ConfirmDeleteDialog";

const InstitutionsPage = () => {
    // --- Refs & Context ---
    const toast = useRef(null);
    const { accessToken, loading: authLoading } = useAuth();

    // --- State Utama ---
    const [institutions, setInstitutions] = useState([]);
    const [pageLoading, setPageLoading] = useState(true);
    const [selectedInstitutions, setSelectedInstitutions] = useState([]);
    const [searchText, setSearchText] = useState("");
    const [debouncedSearchText, setDebouncedSearchText] = useState("");    // --- State untuk Dialog ---
    const [dialogs, setDialogs] = useState({
        detail: false,
        deleteMany: false,
        deleteSingle: false,
        adjustPrint: false,
        pdfPreview: false
    });
    const [selectedInstitution, setSelectedInstitution] = useState(null);

    // --- State untuk Ekspor ---
    const [adjustDialog, setAdjustDialog] = useState(false);
    const [jsPdfPreviewOpen, setJsPdfPreviewOpen] = useState(false);
    const [pdfUrl, setPdfUrl] = useState("");
    const [fileName, setFileName] = useState("Institusi");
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
        { field: "name", header: "Institusi", visible: true },
        { field: "user_name", header: "Nama", visible: true },
        { field: "student_id_number", header: "NIM", visible: true },
        { field: "lecturer_name", header: "Dosen Pembimbing", visible: true },
        { field: "created_at", header: "Tanggal Dibuat", visible: true },
    ]);

    // --- Callbacks & Helper Functions ---
    const showToast = useCallback((severity, summary, detail) => {
        toast.current?.show({ severity, summary, detail, life: 3000 });
    }, []);

    const fetchInstitutions = useCallback(async () => {
        if (!accessToken) return;
        setPageLoading(true);
        setSelectedInstitutions([]);
        try {
            const res = await fetch("/api/admin/institutions", {
                headers: { Authorization: `Bearer ${accessToken}` }
            });
            const body = await res.json();
            if (!res.ok) throw new Error(body.message || "Gagal mengambil data institusi");
            setInstitutions(body.data || []);
        } catch (err) {
            showToast("error", "Error", err.message);
        } finally {
            setPageLoading(false);
        }
    }, [accessToken, showToast]);

    // --- Effect Hooks ---
    useEffect(() => {
        const timerId = setTimeout(() => setDebouncedSearchText(searchText), 500);
        return () => clearTimeout(timerId);
    }, [searchText]);

    useEffect(() => {
        if (!authLoading) fetchInstitutions();
    }, [authLoading, fetchInstitutions]);    // --- Event Handlers ---
    const handleActionSuccess = () => {
        fetchInstitutions();
        setSelectedInstitutions([]);
    };

    const handleDetail = (institution) => {
        setSelectedInstitution(institution);
        setDialogs(prev => ({ ...prev, detail: true }));
    };    const handleDelete = (institution) => {
        setSelectedInstitution(institution);
        setDialogs(prev => ({ ...prev, deleteSingle: true }));
    };

    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        return new Date(dateString).toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };    const exportExcel = async () => {
        if (!institutions.length) return showToast("warn", "Peringatan", "Tidak ada data untuk diekspor");

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet("Institusi");
        const visibleColumns = columnOptions.filter((col) => col.visible);
        worksheet.addRow(visibleColumns.map((col) => col.header));

        institutions.forEach((institution) => {
            const rowData = visibleColumns.map((col) => {
                if (col.field === "created_at") return formatDate(institution[col.field]);
                return institution[col.field] || "";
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
        if (!institutions.length) {
            showToast("warn", "Peringatan", "Tidak ada data untuk dicetak");
            return;
        }
        const currentConfig = config || printConfig;
        const doc = new jsPDF(currentConfig);
        const visibleColumns = columnOptions.filter((col) => col.visible);
        const headers = visibleColumns.map((col) => col.header);
        const data = institutions.map((institution) =>
            visibleColumns.map((col) => {
                if (col.field === "created_at") return formatDate(institution[col.field]);
                return institution[col.field] || "";
            })
        );

        doc.text("Laporan Institusi", currentConfig.marginLeft, currentConfig.marginTop);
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
                    <h3 className="text-2xl font-semibold">Manajemen Institusi</h3>
                    <p className="text-sm text-gray-500">Kelola institusi di sistem.</p>
                </div>
            </div>            <div className="flex flex-row flex-wrap items-center gap-2 mb-4">
                <Button size="small" label="Export" icon="pi pi-file-export" outlined onClick={exportExcel} />
                <Button size="small" label="Print" icon="pi pi-print" outlined onClick={() => setAdjustDialog(true)} />
                <Divider layout="vertical" />
                    <Button
                    size="small"
                    label={`Delete (${selectedInstitutions.length})`}
                    icon="pi pi-trash"
                    severity="danger"
                    outlined
                    onClick={() => setDialogs(prev => ({ ...prev, deleteMany: true }))}
                    disabled={selectedInstitutions.length === 0}
                />
                <Divider layout="vertical" />
                <Button
                    size="small"
                    label="Refresh"
                    icon="pi pi-refresh"
                    outlined
                    onClick={fetchInstitutions}
                    loading={pageLoading}
                />
            </div>

            <InstitutionsTable
                institutions={institutions}
                loading={pageLoading}
                selectedInstitutions={selectedInstitutions}
                onSelectionChange={setSelectedInstitutions}
                onDetail={handleDetail}
                onDelete={handleDelete}
                onSearch={setSearchText}
                searchText={searchText}
            />            {/* Dialog Components */}
            <DetailInstitutionDialog
                visible={dialogs.detail}
                onHide={() => setDialogs(prev => ({ ...prev, detail: false }))}
                institution={selectedInstitution}
            />            <DeleteManyInstitutionsDialog
                visible={dialogs.deleteMany}
                onHide={() => setDialogs(prev => ({ ...prev, deleteMany: false }))}
                selectedInstitutions={selectedInstitutions}
                onDeleteSuccess={handleActionSuccess}
                showToast={showToast}
            />
              <ConfirmDeleteDialog
                visible={dialogs.deleteSingle}
                onHide={() => {
                    setDialogs(prev => ({ ...prev, deleteSingle: false }));
                    setSelectedInstitution(null);
                }}
                itemToDelete={selectedInstitution}
                onDeleteSuccess={handleActionSuccess}
                showToast={showToast}
            />{/* Dialog Ekspor */}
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

export default InstitutionsPage;
