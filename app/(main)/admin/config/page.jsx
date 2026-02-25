"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Toast } from 'primereact/toast';
import { Button } from 'primereact/button';
import { Divider } from 'primereact/divider';
import { Dialog } from 'primereact/dialog';
import { useAuth } from '../../../../layout/context/AuthContext'; // Adjust path

// Import libraries for export
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import dynamic from "next/dynamic";

import ConfigTable from './components/ConfigTable';
import ConfigFormDialog from './components/ConfigFormDialog';
import { ConfirmDeleteDialog, ConfirmDeleteManyDialog } from './components/ConfirmDialogs';
import ConfigDetailDialog from './components/ConfigDetailDialog';

// Dynamic imports for print components
const AdjustPrintMarginLaporan = dynamic(() => import("../../Export/adjustPrintMarginLaporan"), { ssr: false });
const PDFViewer = dynamic(() => import("../../Export/PDFViewer"), { ssr: false });

const CertificateConfigPage = () => {
    const toast = useRef(null);
    const { accessToken } = useAuth();    const [configs, setConfigs] = useState([]);
    const [selectedConfigs, setSelectedConfigs] = useState([]);
    const [loading, setLoading] = useState(true);

    // Dialog states
    const [dialogs, setDialogs] = useState({
        form: false,
        deleteSingle: false,
        deleteMany: false,
        detail: false
    });
    const [selectedConfig, setSelectedConfig] = useState(null);

    // --- NEW STATES FOR EXPORT/PRINT ---
    const [adjustDialog, setAdjustDialog] = useState(false);
    const [jsPdfPreviewOpen, setJsPdfPreviewOpen] = useState(false);
    const [pdfUrl, setPdfUrl] = useState("");
    const [fileName, setFileName] = useState("Certificate_Configs");
    const [printConfig, setPrintConfig] = useState({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        marginLeft: 10,
        marginRight: 10,
        marginTop: 10,
        marginBottom: 10
    });

    const [columnOptions] = useState([
        { field: 'config_name', header: 'Nama Config', visible: true },
        { field: 'company_name', header: 'Nama Perusahaan', visible: true },
        { field: 'leader_name', header: 'Nama Pimpinan', visible: true },
        { field: 'certificate_prefix', header: 'Prefix', visible: true },
        { field: 'is_active', header: 'Status', visible: true },
    ]);

    const showToast = (severity, summary, detail) => {
        toast.current.show({ severity, summary, detail, life: 3000 });
    };

    const fetchConfigs = useCallback(async () => {
        if (!accessToken) return;
        setLoading(true);
        setSelectedConfigs([]);
        try {
            const res = await fetch('/api/admin/certificate-configs', {
                headers: { 'Authorization': `Bearer ${accessToken}` }
            });
            const result = await res.json();
            if (!res.ok) throw new Error(result.message);
            setConfigs(result.data || []);
        } catch (error) {
            showToast('error', 'Error', error.message || 'Gagal mengambil data config');
        } finally {
            setLoading(false);
        }
    }, [accessToken]);

    useEffect(() => {
        fetchConfigs();
    }, [fetchConfigs]);

    // --- NEW EXPORT/PRINT FUNCTIONS ---

    const formatStatus = (isActive) => isActive ? "Aktif" : "Tidak Aktif";

    const exportExcel = async () => {
        if (!configs.length) {
            showToast("warn", "Warning", "No data to export");
            return;
        }
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Certificate Configs');
        const headers = columnOptions.filter(col => col.visible).map(col => col.header);
        worksheet.addRow(headers);

        configs.forEach(config => {
            const rowData = columnOptions.filter(col => col.visible).map(col => {
                if (col.field === 'is_active') return formatStatus(config[col.field]);
                return config[col.field] || '';
            });
            worksheet.addRow(rowData);
        });

        worksheet.getRow(1).eachCell((cell) => { cell.font = { bold: true }; });
        worksheet.columns.forEach(column => { column.width = 25; });

        const buffer = await workbook.xlsx.writeBuffer();
        saveAs(new Blob([buffer]), `${fileName}_${new Date().toISOString().slice(0,10)}.xlsx`);
        showToast("success", "Success", "Data exported to Excel successfully");
    };

    const exportPdf = (config = null) => {
        if (!configs.length) {
            showToast("warn", "Warning", "No data to print");
            return;
        }
        const currentConfig = config || printConfig;
        const doc = new jsPDF(currentConfig);
        const visibleColumns = columnOptions.filter(col => col.visible);
        const headers = visibleColumns.map(col => col.header);
        const data = configs.map(config => visibleColumns.map(col => {
            if (col.field === 'is_active') return formatStatus(config[col.field]);
            return config[col.field] || '';
        }));

        doc.text('Laporan Config Sertifikat', currentConfig.marginLeft, currentConfig.marginTop);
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
    };    const handleAdjust = (newConfig) => {
        setPrintConfig(newConfig);
        exportPdf(newConfig);
    };

    const handleEdit = (config) => {
        setSelectedConfig(config);
        setDialogs(prev => ({ ...prev, form: true }));
    };

    const handleDelete = (config) => {
        setSelectedConfig(config);
        setDialogs(prev => ({ ...prev, deleteSingle: true }));
    };

    const handleDeleteSelected = () => {
        if (selectedConfigs.length === 0) return;
        setDialogs(prev => ({ ...prev, deleteMany: true }));
    };

    const handleViewDetail = (config) => {
        setSelectedConfig(config);
        setDialogs(prev => ({ ...prev, detail: true }));
    };

    const handleActionSuccess = () => {
        fetchConfigs();
        setSelectedConfigs([]);
    };

    return (
        <div className="card shadow-2">
            <Toast ref={toast} />
            <div className="flex justify-content-between items-start mb-4">
                <div>
                    <h3 className="text-2xl font-semibold">Manajemen Config Sertifikat</h3>
                    <p className="text-sm text-gray-500">Buat, edit, dan kelola config sertifikat.</p>
                </div>
            </div>

            <div className="flex flex-row flex-wrap items-center gap-2 mb-4">
                <Button size="small" label="Export" icon="pi pi-file-export" outlined onClick={exportExcel} />
                <Button size="small" label="Print" icon="pi pi-print" outlined onClick={() => setAdjustDialog(true)} />
                <Divider layout="vertical" />                <Button
                    size="small"
                    label="New"
                    icon="pi pi-plus"
                    severity="success"
                    outlined
                    onClick={() => {
                        setSelectedConfig(null);
                        setDialogs(prev => ({ ...prev, form: true }));
                    }}
                />
                <Button
                    size="small"
                    label={`Delete (${selectedConfigs.length})`}
                    icon="pi pi-trash"
                    severity="danger"
                    outlined
                    disabled={selectedConfigs.length === 0}
                    onClick={handleDeleteSelected}
                />
                <Divider layout="vertical" />
                <Button
                    size="small"
                    label="Refresh"
                    icon="pi pi-refresh"
                    outlined
                    onClick={fetchConfigs}
                    disabled={loading}
                />
            </div>

            <ConfigTable
                configs={configs}
                selectedConfigs={selectedConfigs}
                onSelectionChange={setSelectedConfigs}
                loading={loading}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onViewDetail={handleViewDetail}
                onSetActiveSuccess={fetchConfigs}
                showToast={showToast}
            />            <ConfigFormDialog
                visible={dialogs.form}
                onHide={() => setDialogs(prev => ({ ...prev, form: false }))}
                configData={selectedConfig}
                onSaveSuccess={handleActionSuccess}
                showToast={showToast}
            />

            <ConfirmDeleteDialog
                visible={dialogs.deleteSingle}
                onHide={() => {
                    setDialogs(prev => ({ ...prev, deleteSingle: false }));
                    setSelectedConfig(null);
                }}
                config={selectedConfig}
                onDeleteSuccess={handleActionSuccess}
                showToast={showToast}
            />

            <ConfirmDeleteManyDialog
                visible={dialogs.deleteMany}
                onHide={() => setDialogs(prev => ({ ...prev, deleteMany: false }))}
                configs={selectedConfigs}
                onDeleteSuccess={handleActionSuccess}
                showToast={showToast}
            />

            <ConfigDetailDialog
                visible={dialogs.detail}
                onHide={() => setDialogs(prev => ({ ...prev, detail: false }))}
                config={selectedConfig}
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
        </div>
    );
};

export default CertificateConfigPage;
