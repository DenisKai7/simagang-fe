"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Toast } from "primereact/toast";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { Divider } from "primereact/divider";
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import dynamic from "next/dynamic";
import { useAuth } from "../../../../layout/context/AuthContext"; // Sesuaikan path jika perlu

import KtpTable from "./components/KtpTable"; // Sesuaikan path jika perlu
import ConfirmDeleteDialog from "./components/ConfirmDeleteDialog"; // Sesuaikan path jika perlu
import KtpDetailPopup from "./components/KtpDetailPopup"; // Import KtpDetailPopup

// Dynamic imports for print components
const AdjustPrintMarginLaporan = dynamic(() => import("../../Export/adjustPrintMarginLaporan"), { ssr: false });
const PDFViewer = dynamic(() => import("../../Export/PDFViewer"), { ssr: false });

const KtpAdminPage = () => {
    const toast = useRef(null);
    const { accessToken, loading: authLoading } = useAuth();    const [ktpData, setKtpData] = useState([]);
    const [pageLoading, setPageLoading] = useState(true);
    const [selectedItems, setSelectedItems] = useState([]);

    // Dialog states
    const [dialogs, setDialogs] = useState({
        deleteSingle: false,
        deleteMany: false,
        detail: false
    });
    const [selectedKtp, setSelectedKtp] = useState(null);

    // Print and export states
    const [adjustDialog, setAdjustDialog] = useState(false);
    const [jsPdfPreviewOpen, setJsPdfPreviewOpen] = useState(false);
    const [pdfUrl, setPdfUrl] = useState("");
    const [fileName, setFileName] = useState("Data_KTP_Pengguna");
    const [printConfig, setPrintConfig] = useState({
        orientation: 'landscape', unit: 'mm', format: 'a4',
        marginLeft: 10, marginRight: 10, marginTop: 10, marginBottom: 10
    });

    // Definisikan kolom untuk ekspor
    const [columnOptions] = useState([
        { field: 'nik', header: 'NIK', visible: true },
        { field: 'name', header: 'Nama Lengkap', visible: true },
        { field: 'gender', header: 'Jenis Kelamin', visible: true },
        { field: 'birth_place', header: 'Tempat Lahir', visible: true },
        { field: 'birth_date', header: 'Tanggal Lahir', visible: true },
    ]);    const [showKtpDetail, setShowKtpDetail] = useState(false); // State untuk popup detail KTP
    const [ktpDetailData, setKtpDetailData] = useState(null); // State untuk data detail KTP

    const showToast = useCallback((severity, summary, detail) => {
        toast.current?.show({ severity, summary, detail, life: 3000 });
    }, []);

    const fetchKtpData = useCallback(async () => {
        if (!accessToken) return;
        setPageLoading(true);
        setSelectedItems([]);
        try {
            const res = await fetch("/api/admin/ktp", {
                headers: { 'Authorization': `Bearer ${accessToken}` }
            });
            const body = await res.json();
            if (!res.ok) throw new Error(body.message || "Gagal mengambil data KTP");
            setKtpData(body.data?.ktp || []);
        } catch (err) {
            showToast("error", "Error", err.message);
        } finally {
            setPageLoading(false);
        }
    }, [accessToken, showToast]);

    useEffect(() => {
        if (!authLoading) {
            fetchKtpData();
        }
    }, [authLoading, fetchKtpData]);

    const handleActionSuccess = () => {
        fetchKtpData();
        setSelectedItems([]);
    };

    const formatDate = (dateString) => new Date(dateString).toLocaleDateString("id-ID", { day: '2-digit', month: 'short', year: 'numeric' });
    const formatGender = (gender) => gender === 'male' ? 'Laki-laki' : 'Perempuan';

    // --- Export Logic ---
    const exportExcel = async () => {
        if (!ktpData.length) return showToast("warn", "Warning", "Tidak ada data untuk diekspor");

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('KTP Data');
        const headers = columnOptions.filter(col => col.visible).map(col => col.header);
        worksheet.addRow(headers);

        ktpData.forEach(item => {
            const rowData = columnOptions.filter(col => col.visible).map(col => {
                if (col.field === 'birth_date') return formatDate(item[col.field]);
                if (col.field === 'gender') return formatGender(item[col.field]);
                return item[col.field] || '';
            });
            worksheet.addRow(rowData);
        });

        worksheet.getRow(1).eachCell((cell) => { cell.font = { bold: true }; });
        worksheet.columns.forEach(column => { column.width = 25; });

        const buffer = await workbook.xlsx.writeBuffer();
        saveAs(new Blob([buffer]), `${fileName}_${new Date().toISOString().slice(0,10)}.xlsx`);
        showToast("success", "Success", "Data berhasil diekspor ke Excel");
    };

    const exportPdf = (config = null) => {
        if (!ktpData.length) return showToast("warn", "Warning", "Tidak ada data untuk dicetak");

        const currentConfig = config || printConfig;
        const doc = new jsPDF(currentConfig);
        const visibleColumns = columnOptions.filter(col => col.visible);
        const headers = visibleColumns.map(col => col.header);
        const data = ktpData.map(item => visibleColumns.map(col => {
            if (col.field === 'birth_date') return formatDate(item[col.field]);
            if (col.field === 'gender') return formatGender(item[col.field]);
            return item[col.field] || '';
        }));

        doc.text('Laporan Data KTP Pengguna', currentConfig.marginLeft, currentConfig.marginTop);
        autoTable(doc, {
            startY: currentConfig.marginTop + 10,
            head: [headers],
            body: data,
            margin: { left: currentConfig.marginLeft, right: currentConfig.marginRight },
        });

        const pdfBlob = doc.output('blob');
        const url = URL.createObjectURL(pdfBlob);
        setPdfUrl(url);
        setJsPdfPreviewOpen(true);
    };

    const handleAdjust = (newConfig) => {
        setPrintConfig(newConfig);
        exportPdf(newConfig);
    };    // --- Delete Logic ---
    const handleDelete = (item) => {
        setSelectedKtp(item);
        setDialogs(prev => ({ ...prev, deleteSingle: true }));
    };

    const handleDeleteSelected = () => {
        if (selectedItems.length === 0) return showToast("warn", "Peringatan", "Tidak ada item yang dipilih");
        setDialogs(prev => ({ ...prev, deleteMany: true }));
    };

    // Handler untuk membuka popup detail KTP
    const handleKtpDetail = (ktp) => {
        setKtpDetailData(ktp);
        setShowKtpDetail(true);
    };

    return (
        <div className="card shadow-2">
            <Toast ref={toast} />
            <div className="flex justify-content-between items-start mb-4">
                <div>
                    <h3 className="text-2xl font-semibold">Manajemen Data KTP</h3>
                    <p className="text-sm text-gray-500">Kelola data KTP yang dikirimkan oleh pengguna.</p>
                </div>
            </div>            <div className="flex flex-row flex-wrap items-center gap-2 mb-4">
                <Button size="small" label="Export" icon="pi pi-file-export" outlined onClick={exportExcel} />
                <Button size="small" label="Print" icon="pi pi-print" outlined onClick={() => setAdjustDialog(true)} />
                <Divider layout="vertical" />
                <Button size="small" label={`Delete (${selectedItems.length})`} icon="pi pi-trash" severity="danger" outlined onClick={handleDeleteSelected} disabled={selectedItems.length === 0} />
                <Divider layout="vertical" />
                <Button size="small" label="Refresh" icon="pi pi-refresh" outlined onClick={fetchKtpData} disabled={pageLoading} />
            </div>

            <KtpTable
                ktpData={ktpData}
                loading={pageLoading}
                selectedItems={selectedItems}
                onSelectionChange={setSelectedItems}
                onDelete={handleDelete}
                onDetail={handleKtpDetail} // tambahkan prop ini
            />

            <ConfirmDeleteDialog
                visible={dialogs.deleteSingle}
                onHide={() => {
                    setDialogs(prev => ({ ...prev, deleteSingle: false }));
                    setSelectedKtp(null);
                }}
                itemToDelete={selectedKtp}
                onDeleteSuccess={handleActionSuccess}
                showToast={showToast}
            />

            <ConfirmDeleteDialog
                visible={dialogs.deleteMany}
                onHide={() => setDialogs(prev => ({ ...prev, deleteMany: false }))}
                selectedItems={selectedItems}
                onDeleteSuccess={handleActionSuccess}
                showToast={showToast}
            />

            <AdjustPrintMarginLaporan
                key={adjustDialog ? 'open' : 'closed'}
                adjustDialog={adjustDialog}
                setAdjustDialog={setAdjustDialog}
                handleAdjust={handleAdjust}
                excel={exportExcel}
                columnOptions={columnOptions}
                printConfig={printConfig}
                setPrintConfig={setPrintConfig}
            />

            <Dialog visible={jsPdfPreviewOpen} onHide={() => setJsPdfPreviewOpen(false)} modal style={{ width: '90vw', height: '90vh' }} header="PDF Preview">
                <PDFViewer pdfUrl={pdfUrl} fileName={fileName} />
            </Dialog>

            <KtpDetailPopup
                visible={showKtpDetail}
                onHide={() => setShowKtpDetail(false)}
                data={ktpDetailData}
            />
        </div>
    );
};

export default KtpAdminPage;

