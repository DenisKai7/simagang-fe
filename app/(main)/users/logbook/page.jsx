"use client";

import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { Toast } from 'primereact/toast';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Divider } from 'primereact/divider';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import dynamic from 'next/dynamic';
import { useAuth } from '../../../../layout/context/AuthContext';
import LogbookTable from './components/LogbookTable';
import LogbookFormDialog from './components/LogbookFormDialog';
import LogbookConfirmDeleteDialog from './components/LogbookConfirmDeleteDialog';
import ValidatedEntryDialog from './components/ValidatedEntryDialog';
import LogbookDetailModal from './components/LogbookDetailModal';
import LogbookConfirmDeleteManyDialog from './components/LogbookConfirmDeleteManyDialog';


const UserLogbook = () => {
    const toast = useRef(null);
    const { accessToken, logout, user, loading: authLoading } = useAuth();

    const [logbooks, setLogbooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedEntry, setSelectedEntry] = useState(null);
    const [selectedLogbooks, setSelectedLogbooks] = useState([]);

    // State terpusat untuk semua dialog
    const [dialogs, setDialogs] = useState({
        form: false,
        delete: false,
        deleteMany: false,
        validatedInfo: false,
        detail: false,
        adjustPrint: false,
        pdfPreview: false,
    });

    // State untuk konfigurasi cetak dan nama file
    const [fileName, setFileName] = useState("Logbook");
    const [pdfUrl, setPdfUrl] = useState("");
    const [printConfig, setPrintConfig] = useState({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        marginLeft: 10,
        marginRight: 10,
        marginTop: 10,
        marginBottom: 10
    });    const [columnOptions] = useState([
        { field: 'projects', header: 'Proyek', visible: true },
        { field: 'activity', header: 'Kegiatan', visible: true },
        { field: 'date', header: 'Tanggal', visible: true },
        { field: 'attendance', header: 'Kehadiran', visible: true },
        { field: 'status', header: 'Status', visible: true },
    ]);

    // Dynamic Imports
    const AdjustPrintMarginLaporan = dynamic(() => import("../../Export/adjustPrintMarginLaporan"), { ssr: false });
    const PDFViewer = dynamic(() => import("../../Export/PDFViewer"), { ssr: false });

    const actionableLogbooks = useMemo(() =>
        selectedLogbooks.filter(log => log.status === 'pending'),
        [selectedLogbooks]
    );

    const showToast = useCallback((sev, sum, detail) => toast.current?.show({ severity: sev, summary: sum, detail, life: 3000 }), []);

    const redirectToLogin = useCallback(() => {
        showToast('error', 'Sesi Berakhir', 'Silakan login kembali');
        setTimeout(() => logout(), 2000);
    }, [logout, showToast]);

    const fetchLogbooks = useCallback(async () => {
        if (!accessToken) return;
        setLoading(true);
        setSelectedLogbooks([]);
        try {
            const res = await fetch('/api/users/logbook', {
                headers: { 'Authorization': `Bearer ${accessToken}` }
            });
            if (res.status === 401) { redirectToLogin(); return; }
            const body = await res.json();
            if (!res.ok) throw new Error(body.message || 'Failed to fetch data');
            setLogbooks(body.data?.logbooks || body.data || []);
        } catch (err) {
            showToast('error', 'Error', err.message);
        } finally { setLoading(false); }
    }, [accessToken, showToast, redirectToLogin]);

    useEffect(() => {
        if (!authLoading && accessToken) {
            fetchLogbooks();
        } else if (!authLoading && !accessToken) {
            redirectToLogin();
        }
    }, [authLoading, accessToken, fetchLogbooks, redirectToLogin]);

    // --- Handlers ---
    const handleOpenDialog = (dialogName, data = null) => {
        setSelectedEntry(data);
        setDialogs(prev => ({ ...prev, [dialogName]: true }));
    };

    const handleHideDialog = (dialogName) => {
        setDialogs(prev => ({ ...prev, [dialogName]: false }));
        setSelectedEntry(null);
    };

    const handleEdit = (row) => {
        if (row.status === 'validated') {
            handleOpenDialog('validatedInfo');
            return;
        }
        handleOpenDialog('form', row);
    };

    const handleDelete = (row) => {
        if (row.status === 'validated') {
            handleOpenDialog('validatedInfo');
            return;
        }
        handleOpenDialog('delete', row);
    };

    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        return new Date(dateString).toLocaleDateString("id-ID", {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
        });
    };

    const formatStatus = (status) => {
        return status ? status.charAt(0).toUpperCase() + status.slice(1) : "N/A";
    };

    // --- Fungsi Ekspor ke Excel ---
    const exportExcel = async () => {
        if (!logbooks.length) {
            showToast("warn", "Warning", "Tidak ada data untuk diekspor");
            return;
        }
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Logbook');
        const headers = columnOptions.filter(col => col.visible).map(col => col.header);
        worksheet.addRow(headers);        logbooks.forEach(log => {
            const rowData = columnOptions.filter(col => col.visible).map(col => {
                if (col.field === 'projects') {
                    return log.projects && log.projects.length > 0
                        ? log.projects.map(p => p.name).join(', ')
                        : '-';
                }
                if (col.field === 'date') return formatDate(log[col.field]);
                if (col.field === 'status') return formatStatus(log[col.field]);
                return log[col.field] || '';
            });
            worksheet.addRow(rowData);
        });
        worksheet.getRow(1).eachCell((cell) => { cell.font = { bold: true }; });
        worksheet.columns.forEach(column => { column.width = 25; });
        const buffer = await workbook.xlsx.writeBuffer();
        saveAs(new Blob([buffer]), `${fileName}_${new Date().toISOString().slice(0,10)}.xlsx`);
        showToast("success", "Success", "Data berhasil diekspor ke Excel");
    };

    // --- Fungsi Ekspor ke PDF ---
    const exportPdf = (config = null) => {
        const dataSource = selectedLogbooks.length > 0 ? selectedLogbooks : logbooks;
        if (dataSource.length === 0) {
            showToast("warn", "Warning", "Tidak ada data untuk dicetak");
            return;
        }
        const currentConfig = config || printConfig;
        const doc = new jsPDF(currentConfig);
        const headers = columnOptions.map(col => col.header);        const data = dataSource.map(log =>
            columnOptions.map(col => {
                if (col.field === 'projects') {
                    return log.projects && log.projects.length > 0
                        ? log.projects.map(p => p.name).join(', ')
                        : '-';
                }
                if (col.field === 'date') return formatDate(log[col.field]);
                if (col.field === 'status') return formatStatus(log[col.field]);
                return log[col.field] || '-';
            })
        );
        doc.text('Laporan Logbook Harian', currentConfig.marginLeft, currentConfig.marginTop);
        autoTable(doc, {
            startY: currentConfig.marginTop + 10,
            head: [headers],
            body: data,
            margin: { left: currentConfig.marginLeft, right: currentConfig.marginRight },
        });
        const pdfBlob = doc.output('blob');
        const url = URL.createObjectURL(pdfBlob);
        setPdfUrl(url);
        handleOpenDialog('pdfPreview'); // Buka dialog pratinjau menggunakan handler
    };

    const handleAdjust = (newConfig) => {
        setPrintConfig(newConfig);
        exportPdf(newConfig); // Langsung generate PDF setelah konfigurasi di-set
    };

    return (
        <div className="p-4">
            <Toast ref={toast} position="top-right" />
            <div className="card shadow-2">
                <div className="flex justify-content-between items-start mb-4">
                    <div>
                        <h3 className="text-2xl font-semibold">Logbook Harian</h3>
                        <p className="text-sm text-gray-500">Catat aktivitas harian magang Anda</p>
                    </div>
                </div>

                <div className="flex flex-row flex-wrap items-center gap-2 mb-4">
                    <Button size="small" label="Export" icon="pi pi-file-export" outlined onClick={exportExcel} />
                    <Button size="small" label="Print" icon="pi pi-print" outlined onClick={() => handleOpenDialog('adjustPrint')} />
                    <Divider layout="vertical" />
                    <Button size="small" label="New" icon="pi pi-plus" severity="success" outlined onClick={() => handleOpenDialog('form')} />
                    <Button size="small" label={`Delete (${actionableLogbooks.length})`} icon="pi pi-trash" severity="danger" outlined onClick={() => handleOpenDialog('deleteMany')} disabled={actionableLogbooks.length === 0} />
                    <Divider layout="vertical" />
                    <Button size="small" label="Refresh" icon="pi pi-refresh" outlined onClick={fetchLogbooks} disabled={loading} />
                </div>

                <LogbookTable
                    logbooks={logbooks}
                    loading={loading}
                    onView={(row) => handleOpenDialog('detail', row)}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    selectedLogbooks={selectedLogbooks}
                    onSelectionChange={setSelectedLogbooks}
                />

                {/* --- Dialogs --- */}
                <LogbookDetailModal
                    visible={dialogs.detail}
                    onHide={() => handleHideDialog('detail')}
                    logbook={selectedEntry}
                />

                <LogbookFormDialog
                    visible={dialogs.form}
                    onHide={() => handleHideDialog('form')}
                    logbook={selectedEntry}
                    fetchLogbooks={fetchLogbooks}
                    showToast={showToast}
                    allLogbooks={logbooks}
                />

                <LogbookConfirmDeleteDialog
                    visible={dialogs.delete}
                    onHide={() => handleHideDialog('delete')}
                    entry={selectedEntry}
                    onDeleteSuccess={fetchLogbooks}
                    showToast={showToast}
                />

                <LogbookConfirmDeleteManyDialog
                    visible={dialogs.deleteMany}
                    onHide={() => handleHideDialog('deleteMany')}
                    selectedLogbooks={actionableLogbooks}
                    onDeleteSuccess={() => {
                        fetchLogbooks();
                        setSelectedLogbooks([]);
                    }}
                    showToast={showToast}
                />

                <ValidatedEntryDialog
                    visible={dialogs.validatedInfo}
                    onHide={() => handleHideDialog('validatedInfo')}
                />

                <AdjustPrintMarginLaporan
                    key={dialogs.adjustPrint ? 'open' : 'closed'}
                    // PERBAIKAN: Kirim prop untuk mengontrol visibilitas dialog
                    adjustDialog={dialogs.adjustPrint}
                    setAdjustDialog={(visible) => setDialogs(prev => ({...prev, adjustPrint: visible}))}
                    handleAdjust={handleAdjust}
                    excel={exportExcel}
                    columnOptions={columnOptions}
                    printConfig={printConfig}
                    setPrintConfig={setPrintConfig}
                />

                {/* PERBAIKAN: Gunakan state 'dialogs.pdfPreview' untuk visibilitas dan 'handleHideDialog' untuk menutup */}
                <Dialog
                    visible={dialogs.pdfPreview}
                    onHide={() => handleHideDialog('pdfPreview')}
                    modal
                    style={{ width: '90vw', height: '90vh' }}
                    header="PDF Preview"
                >
                    <PDFViewer pdfUrl={pdfUrl} fileName={fileName} />
                </Dialog>
            </div>
        </div>
    );
};

export default UserLogbook;
