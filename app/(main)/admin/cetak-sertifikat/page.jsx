"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Toast } from 'primereact/toast';
import { Button } from 'primereact/button';
import { Divider } from 'primereact/divider';
import { Dialog } from 'primereact/dialog';
import { useAuth } from '../../../../layout/context/AuthContext'; // Sesuaikan path

// Import libraries for export
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import dynamic from "next/dynamic";

import CertificateTable from './components/CertificateTable';
import CreateCertificateDialog from './components/CreateCertificateDialog';
import { ConfirmDeleteDialog, ConfirmDeleteManyDialog } from './components/ConfirmDialogs';

// Dynamic imports for print components
const AdjustPrintMarginLaporan = dynamic(() => import("../../Export/adjustPrintMarginLaporan"), { ssr: false });
const PDFViewer = dynamic(() => import("../../Export/PDFViewer"), { ssr: false });

const CertificatePage = () => {
    const toast = useRef(null);
    const { accessToken } = useAuth();    const [certificates, setCertificates] = useState([]);
    const [users, setUsers] = useState([]);
    const [activeTemplate, setActiveTemplate] = useState(null);
    const [selectedCertificates, setSelectedCertificates] = useState([]);
    const [loading, setLoading] = useState(true);

    // Dialog states
    const [dialogs, setDialogs] = useState({
        create: false,
        deleteSingle: false,
        deleteMany: false
    });
    const [selectedCertificate, setSelectedCertificate] = useState(null);

    // --- STATES FOR EXPORT/PRINT ---
    const [adjustDialog, setAdjustDialog] = useState(false);
    const [jsPdfPreviewOpen, setJsPdfPreviewOpen] = useState(false);
    const [pdfUrl, setPdfUrl] = useState("");
    const [fileName, setFileName] = useState("Certificates");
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
        { field: 'user_name', header: 'Recipient Name', visible: true },
        { field: 'certificate_number', header: 'Certificate Number', visible: true },
        { field: 'issued_date', header: 'Issued Date', visible: true },
        { field: 'issued_by_name', header: 'Issued By', visible: true },
    ]);

    const showToast = (severity, summary, detail) => {
        toast.current.show({ severity, summary, detail, life: 3000 });
    };

    const fetchData = useCallback(async () => {
        if (!accessToken) return;
        setLoading(true);
        setSelectedCertificates([]);
        try {
            const [certsRes, graduatedUsersRes, templatesRes] = await Promise.all([
                fetch('/api/admin/sertifikat', { headers: { 'Authorization': `Bearer ${accessToken}` } }),
                fetch('/api/admin/sertifikat/graduate-users', { headers: { 'Authorization': `Bearer ${accessToken}` } }),
                fetch('/api/admin/certificate-configs', { headers: { 'Authorization': `Bearer ${accessToken}` } })
            ]);

            const certsResult = await certsRes.json();
            const graduatedUsersResult = await graduatedUsersRes.json();
            const templatesResult = await templatesRes.json();

            if (!certsRes.ok) throw new Error(certsResult.message || 'Failed to fetch certificates');
            if (!graduatedUsersRes.ok) throw new Error(graduatedUsersResult.message || 'Failed to fetch graduated users');
            if (!templatesRes.ok) throw new Error(templatesResult.message || 'Failed to fetch templates');

            setCertificates(certsResult.data.sertifikats || []);
            setUsers(graduatedUsersResult.data?.users || []);

            const active = templatesResult.data.find(t => t.is_active);
            if (!active) {
                showToast('warn', 'Warning', 'No active certificate template found. Please set one.');
            }
            setActiveTemplate(active);

        } catch (error) {
            showToast('error', 'Error', error.message);
        } finally {
            setLoading(false);
        }
    }, [accessToken]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // --- EXPORT/PRINT FUNCTIONS ---

    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        return new Date(dateString).toLocaleDateString("id-ID", {
            day: '2-digit', month: 'long', year: 'numeric'
        });
    };

    const formatCertificateNumber = (cert) => {
        return `${cert.certificate_prefix}/${String(cert.certificate_sequence).padStart(3, '0')}`;
    };

    const exportExcel = async () => {
        if (!certificates.length) {
            showToast("warn", "Warning", "No data to export");
            return;
        }
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Certificates');
        const headers = columnOptions.filter(col => col.visible).map(col => col.header);
        worksheet.addRow(headers);

        certificates.forEach(cert => {
            const rowData = columnOptions.filter(col => col.visible).map(col => {
                if (col.field === 'certificate_number') return formatCertificateNumber(cert);
                if (col.field === 'issued_date') return formatDate(cert[col.field]);
                return cert[col.field] || '';
            });
            worksheet.addRow(rowData);
        });

        worksheet.getRow(1).eachCell((cell) => { cell.font = { bold: true }; });
        worksheet.columns.forEach(column => { column.width = 30; });

        const buffer = await workbook.xlsx.writeBuffer();
        saveAs(new Blob([buffer]), `${fileName}_${new Date().toISOString().slice(0,10)}.xlsx`);
        showToast("success", "Success", "Data exported to Excel successfully");
    };

    const exportPdf = (config = null) => {
        if (!certificates.length) {
            showToast("warn", "Warning", "No data to print");
            return;
        }
        const currentConfig = config || printConfig;
        const doc = new jsPDF(currentConfig);
        const visibleColumns = columnOptions.filter(col => col.visible);
        const headers = visibleColumns.map(col => col.header);
        const data = certificates.map(cert => visibleColumns.map(col => {
            if (col.field === 'certificate_number') return formatCertificateNumber(cert);
            if (col.field === 'issued_date') return formatDate(cert[col.field]);
            return cert[col.field] || '';
        }));

        doc.text('Certificates Report', currentConfig.marginLeft, currentConfig.marginTop);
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
    };    const handleDelete = (certificate) => {
        setSelectedCertificate(certificate);
        setDialogs(prev => ({ ...prev, deleteSingle: true }));
    };

    const handleDeleteSelected = () => {
        if (selectedCertificates.length === 0) return;
        setDialogs(prev => ({ ...prev, deleteMany: true }));
    };

    const handleActionSuccess = () => {
        fetchData();
        setSelectedCertificates([]);
    };

    return (
        <div className="card shadow-2">
            <Toast ref={toast} />
            <div className="flex justify-content-between align-items-start mb-4">
                <div>
                    <h3 className="text-2xl font-semibold">Manajemen Sertifikat</h3>
                    <p className="text-sm text-gray-500">Generate, lihat, dan kelola sertifikat pengguna.</p>
                </div>
            </div>

            <div className="flex flex-row flex-wrap items-center gap-2 mb-4">
                <Button size="small" label="Export" icon="pi pi-file-export" outlined onClick={exportExcel} />
                <Button size="small" label="Print" icon="pi pi-print" outlined onClick={() => setAdjustDialog(true)} />
                <Divider layout="vertical" />                <Button
                    size="small"
                    label="Generate"
                    icon="pi pi-plus"
                    severity="success"
                    outlined
                    onClick={() => setDialogs(prev => ({ ...prev, create: true }))}
                    disabled={!activeTemplate}
                />
                <Button
                    size="small"
                    label={`Delete (${selectedCertificates.length})`}
                    icon="pi pi-trash"
                    severity="danger"
                    outlined
                    disabled={selectedCertificates.length === 0}
                    onClick={handleDeleteSelected}
                />
                <Divider layout="vertical" />
                <Button
                    size="small"
                    label="Refresh"
                    icon="pi pi-refresh"
                    outlined
                    onClick={fetchData}
                    disabled={loading}
                />
            </div>

            <CertificateTable
                certificates={certificates}
                selectedCertificates={selectedCertificates}
                onSelectionChange={setSelectedCertificates}
                loading={loading}
                onDelete={handleDelete}
            />            <CreateCertificateDialog
                visible={dialogs.create}
                onHide={() => setDialogs(prev => ({ ...prev, create: false }))}
                users={users}
                activeTemplate={activeTemplate}
                onSaveSuccess={handleActionSuccess}
                showToast={showToast}
            />

            <ConfirmDeleteDialog
                visible={dialogs.deleteSingle}
                onHide={() => {
                    setDialogs(prev => ({ ...prev, deleteSingle: false }));
                    setSelectedCertificate(null);
                }}
                certificate={selectedCertificate}
                onDeleteSuccess={handleActionSuccess}
                showToast={showToast}
            />

            <ConfirmDeleteManyDialog
                visible={dialogs.deleteMany}
                onHide={() => setDialogs(prev => ({ ...prev, deleteMany: false }))}
                certificates={selectedCertificates}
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

            <Dialog visible={jsPdfPreviewOpen} onHide={() => setJsPdfPreviewOpen(false)} modal style={{ width: '90vw', height: '90vh' }} header="Pratinjau PDF">
                <PDFViewer pdfUrl={pdfUrl} fileName={fileName} />
            </Dialog>
        </div>
    );
};

export default CertificatePage;
