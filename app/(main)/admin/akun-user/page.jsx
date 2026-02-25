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
import { useAuth } from "../../../../layout/context/AuthContext";

import UserTable from "./components/UserTable";
import UserFormDialog from "./components/UserFormDialog";
import ConfirmDeleteDialog from "./components/ConfirmDeleteDialog";

// Dynamic imports for print components
const AdjustPrintMarginLaporan = dynamic(() => import("../../Export/adjustPrintMarginLaporan"), { ssr: false });
const PDFViewer = dynamic(() => import("../../Export/PDFViewer"), { ssr: false });

const UserPage = () => {
    const toast = useRef(null);
    const { accessToken, loading: authLoading } = useAuth();

    const [users, setUsers] = useState([]);
    const [pageLoading, setPageLoading] = useState(true);
    const [selectedUser, setSelectedUser] = useState(null);
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [isFormOpen, setFormOpen] = useState(false);
    const [isDeleteOpen, setDeleteOpen] = useState(false);

    // Print and export states
    const [adjustDialog, setAdjustDialog] = useState(false);
    const [jsPdfPreviewOpen, setJsPdfPreviewOpen] = useState(false);
    const [pdfUrl, setPdfUrl] = useState("");
    const [fileName, setFileName] = useState("Users");
    const [printConfig, setPrintConfig] = useState({
        orientation: 'portrait', unit: 'mm', format: 'a4',
        marginLeft: 10, marginRight: 10, marginTop: 10, marginBottom: 10
    });

    const [columnOptions] = useState([
        { field: 'name', header: 'Name', visible: true },
        { field: 'email', header: 'Email', visible: true },
        { field: 'role', header: 'Role', visible: true },
        { field: 'status', header: 'Status', visible: true },
        { field: 'created_at', header: 'Created Date', visible: true },
    ]);

    const showToast = useCallback((severity, summary, detail) => {
        toast.current?.show({ severity, summary, detail, life: 3000 });
    }, []);

    const fetchUsers = useCallback(async () => {
        if (!accessToken) return;
        setPageLoading(true);
        setSelectedUsers([]);
        try {
            const res = await fetch("/api/admin/users", {
                headers: { 'Authorization': `Bearer ${accessToken}` }
            });
            const body = await res.json();
            if (!res.ok) throw new Error(body.message || "Failed to fetch users");
            setUsers(body.data || []);
        } catch (err) {
            showToast("error", "Error", err.message);
        } finally {
            setPageLoading(false);
        }
    }, [accessToken, showToast]);

    useEffect(() => {
        // Only fetch data after the initial authentication check is complete
        if (!authLoading) {
            fetchUsers();
        }
    }, [authLoading, fetchUsers]);

    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        return new Date(dateString).toLocaleDateString("id-ID", {
            day: '2-digit', month: 'short', year: 'numeric'
        });
    };

    const formatStatus = (status) => status === "active" ? "Active" : "Inactive";

    // --- Export to Excel ---
    const exportExcel = async () => {
        if (!users.length) {
            showToast("warn", "Warning", "No data to export");
            return;
        }
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Users');
        const headers = columnOptions.filter(col => col.visible).map(col => col.header);
        worksheet.addRow(headers);

        users.forEach(user => {
            const rowData = columnOptions.filter(col => col.visible).map(col => {
                if (col.field === 'created_at') return formatDate(user[col.field]);
                if (col.field === 'status') return formatStatus(user[col.field]);
                return user[col.field] || '';
            });
            worksheet.addRow(rowData);
        });

        worksheet.getRow(1).eachCell((cell) => { cell.font = { bold: true }; });
        worksheet.columns.forEach(column => { column.width = 25; });

        const buffer = await workbook.xlsx.writeBuffer();
        saveAs(new Blob([buffer]), `${fileName}_${new Date().toISOString().slice(0,10)}.xlsx`);
        showToast("success", "Success", "Data exported to Excel successfully");
    };

    // --- Export to PDF ---
    const exportPdf = (config = null) => {
        if (!users.length) {
            showToast("warn", "Warning", "No data to print");
            return;
        }
        const currentConfig = config || printConfig;
        const doc = new jsPDF(currentConfig);
        const visibleColumns = columnOptions.filter(col => col.visible);
        const headers = visibleColumns.map(col => col.header);
        const data = users.map(user => visibleColumns.map(col => {
            if (col.field === 'created_at') return formatDate(user[col.field]);
            if (col.field === 'status') return formatStatus(user[col.field]);
            return user[col.field] || '';
        }));

        doc.text('Users Report', currentConfig.marginLeft, currentConfig.marginTop);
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
    };

    const handleDelete = (user) => {
        setSelectedUser(user);
        setDeleteOpen(true);
    };

    const handleDeleteSelected = () => {
        if (selectedUsers.length === 0) {
            showToast("warn", "Warning", "No users selected");
            return;
        }
        setSelectedUser(null);
        setDeleteOpen(true);
    };

    return (
        <div className="card shadow-2">
            <Toast ref={toast} />

            <div className="flex justify-content-between items-start mb-4">
                <div>
                    <h3 className="text-2xl font-semibold">Manajemen Akun User</h3>
                    <p className="text-sm text-gray-500">Kelola pengguna di dalam sistem</p>
                </div>
            </div>

            <div className="flex flex-row flex-wrap items-center gap-2 mb-4">
                <Button size="small" label="Export" icon="pi pi-file-export" outlined onClick={exportExcel} />
                <Button size="small" label="Print" icon="pi pi-print" outlined onClick={() => setAdjustDialog(true)} />
                <Divider layout="vertical" />
                <Button size="small" label="New" icon="pi pi-plus" outlined severity="success" onClick={() => { setSelectedUser(null); setFormOpen(true); }} />
                <Button size="small" label={`Delete (${selectedUsers.length})`} icon="pi pi-trash" severity="danger" outlined onClick={handleDeleteSelected} disabled={selectedUsers.length === 0} />
                <Divider layout="vertical" />
                <Button size="small" label="Refresh" icon="pi pi-refresh" outlined onClick={fetchUsers} disabled={pageLoading} />
            </div>

            <UserTable
                users={users}
                loading={pageLoading}
                selectedUsers={selectedUsers}
                onSelectionChange={setSelectedUsers}
                onEdit={(user) => { setSelectedUser(user); setFormOpen(true); }}
                onDelete={handleDelete}
            />

            <UserFormDialog
                visible={isFormOpen}
                onHide={() => { setFormOpen(false); setSelectedUser(null); }}
                user={selectedUser}
                onSaveSuccess={fetchUsers}
                showToast={showToast}
            />

            <ConfirmDeleteDialog
                visible={isDeleteOpen}
                onHide={() => { setDeleteOpen(false); setSelectedUser(null); }}
                user={selectedUser}
                selectedUsers={selectedUsers}
                onDeleteSuccess={fetchUsers}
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
        </div>
    );
};

export default UserPage;
