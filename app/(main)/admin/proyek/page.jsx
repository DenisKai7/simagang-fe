"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Toast } from "primereact/toast";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { Divider } from "primereact/divider";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import dynamic from "next/dynamic";
import { useAuth } from "../../../../layout/context/AuthContext"; // Sesuaikan path jika perlu

import ProjectTable from "./components/ProjectTable";
import ProjectFormDialog from "./components/ProjectFormDialog";
import ConfirmDeleteDialog from "./components/ConfirmDeleteDialog";
import AssignUserDialog from "./components/AssignUserDialog";

const AdjustPrintMarginLaporan = dynamic(() => import("../../Export/adjustPrintMarginLaporan"), { ssr: false });
const PDFViewer = dynamic(() => import("../../Export/PDFViewer"), { ssr: false });

const ProjectPage = () => {
    const toast = useRef(null);
    const { accessToken, loading: authLoading } = useAuth();
    const fileInputRef = useRef(null);

    const [projects, setProjects] = useState([]);
    const [pageLoading, setPageLoading] = useState(true);
    const [selectedProject, setSelectedProject] = useState(null);
    const [selectedProjects, setSelectedProjects] = useState([]);
    const [isFormOpen, setFormOpen] = useState(false);
    const [isDeleteOpen, setDeleteOpen] = useState(false);
    const [isAssignOpen, setAssignOpen] = useState(false);

    const [adjustDialog, setAdjustDialog] = useState(false);
    const [jsPdfPreviewOpen, setJsPdfPreviewOpen] = useState(false);
    const [pdfUrl, setPdfUrl] = useState("");
    const [fileName, setFileName] = useState("Projects");
    const [printConfig, setPrintConfig] = useState({
        orientation: "landscape",
        unit: "mm",
        format: "a4", // Default landscape untuk project
        marginLeft: 10,
        marginRight: 10,
        marginTop: 10,
        marginBottom: 10
    });

    // --- Opsi kolom untuk export ---
    const [columnOptions] = useState([
        { field: "name", header: "Nama", visible: true },
        { field: "description", header: "Deskripsi", visible: true },
        { field: "status", header: "Status", visible: true },
        { field: "assigned_users", header: "Ditugaskan Ke", visible: true },
        { field: "start_date", header: "Tanggal Mulai", visible: true },
        { field: "end_date", header: "Tanggal Berakhir", visible: true }
    ]);
    const showToast = useCallback((severity, summary, detail) => {
        toast.current?.show({ severity, summary, detail, life: 3000 });
    }, []);

    const fetchProjects = useCallback(async () => {
        if (!accessToken) return;
        setPageLoading(true);
        setSelectedProjects([]);
        try {
            const res = await fetch("/api/admin/projects", {
                // --- UBAH API ENDPOINT ---
                headers: { Authorization: `Bearer ${accessToken}` }
            });
            const body = await res.json();
            if (!res.ok) throw new Error(body.message || "Gagal mengambil data proyek");
            const projectsData = Array.isArray(body.data.projects) ? body.data.projects : [];
            setProjects(projectsData);
        } catch (err) {
            showToast("error", "Error", err.message);
        } finally {
            setPageLoading(false);
        }
    }, [accessToken, showToast]);

    const [assignableUsers, setAssignableUsers] = useState([]);
    const fetchAssignableUsers = useCallback(async () => {
        if (!accessToken) return;
        try {
            const res = await fetch("/api/admin/projects/assignable-users", {
                headers: { Authorization: `Bearer ${accessToken}` }
            });
            const body = await res.json();
            if (!res.ok) throw new Error(body.message || "Gagal mengambil data user");
            setAssignableUsers(body.data || []);
        } catch (err) {
            showToast("error", "Gagal mengambil data user", err.message);
        }
    }, [accessToken, showToast]);

    useEffect(() => {
        if (!authLoading) {
            fetchProjects();
            fetchAssignableUsers();
        }
    }, [authLoading, fetchProjects, fetchAssignableUsers]);

    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        return new Date(dateString).toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    // --- Logika Export to Excel ---
    const exportExcel = async () => {
        if (!projects.length) {
            showToast("warn", "Peringatan", "Tidak ada data untuk diekspor");
            return;
        }
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet("Projects");
        const headers = columnOptions.filter((col) => col.visible).map((col) => col.header);
        worksheet.addRow(headers);

        projects.forEach((project) => {
            const rowData = columnOptions
                .filter((col) => col.visible)
                .map((col) => {
                    if (["start_date", "end_date"].includes(col.field)) {
                        return formatDate(project[col.field]);
                    }
                    if (col.field === "assigned_users") {
                        return Array.isArray(project.assigned_users)
                            ? project.assigned_users.map(u => u.name).join(", ")
                            : "";
                    }
                    return project[col.field] || "";
                });
            worksheet.addRow(rowData);
        });

        worksheet.getRow(1).eachCell((cell) => {
            cell.font = { bold: true };
        });
        worksheet.columns.forEach((column) => {
            column.width = 25;
        });

        const buffer = await workbook.xlsx.writeBuffer();
        saveAs(new Blob([buffer]), `${fileName}_${new Date().toISOString().slice(0, 10)}.xlsx`);
        showToast("success", "Berhasil", "Data berhasil diekspor ke Excel");
    };

    // --- Logika Export to PDF ---
    const exportPdf = (config = null) => {
        if (!projects.length) {
            showToast("warn", "Peringatan", "Tidak ada data untuk dicetak");
            return;
        }
        const currentConfig = config || printConfig;
        const doc = new jsPDF(currentConfig);
        const visibleColumns = columnOptions.filter((col) => col.visible);
        const headers = visibleColumns.map((col) => col.header);
        const data = projects.map((project) =>
            visibleColumns.map((col) => {
                if (["start_date", "end_date"].includes(col.field)) {
                    return formatDate(project[col.field]);
                }
                if (col.field === "assigned_users") {
                    return Array.isArray(project.assigned_users)
                        ? project.assigned_users.map(u => u.name).join(", ")
                        : "";
                }
                return project[col.field] || "";
            })
        );

        doc.text("Projects Report", currentConfig.marginLeft, currentConfig.marginTop);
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

    // --- Handler untuk penyesuaian margin print ---
    const handleAdjust = (newConfig) => {
        setPrintConfig(newConfig);
        exportPdf(newConfig);
    };

    // --- Logika Import (disesuaikan untuk project) ---
    const handleImport = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            const workbook = new ExcelJS.Workbook();
            await workbook.xlsx.load(await file.arrayBuffer());
            const worksheet = workbook.getWorksheet(1);
            const dataToImport = [];

            // Sesuaikan header dengan data project
            const headers = ["name", "description", "status", "start_date", "end_date"];
            worksheet.eachRow((row, rowNumber) => {
                if (rowNumber === 1) return; // Lewati baris header
                const rowData = {};
                row.eachCell((cell, colNumber) => {
                    const header = headers[colNumber - 1];
                    if (header) {
                        // Validasi sederhana untuk status
                        if (header === "status" && !["ongoing", "completed", "archived"].includes(cell.value)) {
                            rowData[header] = "ongoing"; // default
                        } else {
                            rowData[header] = cell.value;
                        }
                    }
                });
                if (rowData.name) dataToImport.push(rowData);
            });

            // Kirim data ke API satu per satu
            for (const item of dataToImport) {
                const res = await fetch("/api/admin/projects", {
                    method: "POST",
                    headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
                    body: JSON.stringify(item)
                });
                if (!res.ok) throw new Error((await res.json()).message || "Gagal mengimpor data proyek");
            }
            showToast("success", "Berhasil", `${dataToImport.length} proyek berhasil diimpor`);
            fetchProjects();
        } catch (err) {
            showToast("error", "Gagal", err.message);
        }
        e.target.value = ""; // Reset input file
    };

    const handleDelete = (project) => {
        setSelectedProject(project);
        setDeleteOpen(true);
    };

    const handleDeleteSelected = () => {
        if (selectedProjects.length === 0) {
            showToast("warn", "Peringatan", "Tidak ada proyek yang dipilih");
            return;
        }
        setSelectedProject(null); // Pastikan null agar dialog masuk mode bulk delete
        setDeleteOpen(true);
    };

    const handleOpenAssignDialog = (project) => {
        setSelectedProject(project); // Set proyek yang dipilih
        setAssignOpen(true); // Buka dialog
    };

    return (
        <div className="card shadow-2">
            <Toast ref={toast} />
            <input type="file" ref={fileInputRef} accept=".xlsx,.xls" onChange={handleImport} style={{ display: "none" }} />

            <div className="flex justify-content-between items-start mb-4">
                <div>
                    <h3 className="text-2xl font-semibold">Manajemen Proyek</h3>
                    <p className="text-sm text-gray-500">Kelola proyek dan tugaskan ke peserta magang</p>
                </div>
            </div>

            <div className="flex flex-row flex-wrap items-center gap-2 mb-4">
                <Button size="small" label="Export" icon="pi pi-file-export" outlined onClick={exportExcel} />
                <Button size="small" label="Print" icon="pi pi-print" outlined onClick={() => setAdjustDialog(true)} />
                <Divider layout="vertical" />
                <Button
                    size="small"
                    label="New"
                    icon="pi pi-plus"
                    outlined
                    severity="success"
                    onClick={() => {
                        setSelectedProject(null);
                        setFormOpen(true);
                    }}
                />
                <Button size="small" label={`Delete (${selectedProjects.length})`} icon="pi pi-trash" severity="danger" outlined onClick={handleDeleteSelected} disabled={selectedProjects.length === 0} />
                <Divider layout="vertical" />
                <Button size="small" label="Refresh" icon="pi pi-refresh" outlined onClick={fetchProjects} disabled={pageLoading} />
            </div>

            <ProjectTable
                projects={projects}
                loading={pageLoading}
                selectedProjects={selectedProjects}
                onSelectionChange={setSelectedProjects}
                onEdit={(project) => {
                    setSelectedProject(project);
                    setFormOpen(true);
                }}
                onAssign={handleOpenAssignDialog} // <-- Teruskan handler ke tabel
                onDelete={(project) => {
                    setSelectedProject(project);
                    setDeleteOpen(true);
                }}
            />

            <ProjectFormDialog
                visible={isFormOpen}
                onHide={() => {
                    setFormOpen(false);
                    setSelectedProject(null);
                }}
                project={selectedProject}
                onSaveSuccess={fetchProjects}
                showToast={showToast}
            />

            <AssignUserDialog
                visible={isAssignOpen}
                onHide={() => {
                    setAssignOpen(false);
                    setSelectedProject(null);
                }}
                project={selectedProject}
                onSaveSuccess={fetchProjects}
                showToast={showToast}
                allUsers={assignableUsers}
            />

            <ConfirmDeleteDialog
                visible={isDeleteOpen}
                onHide={() => {
                    setDeleteOpen(false);
                    setSelectedProject(null);
                }}
                itemToDelete={selectedProject}
                selectedItems={selectedProjects}
                apiPath="/api/admin/projects"
                itemName="project"
                onDeleteSuccess={fetchProjects}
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

            <Dialog visible={jsPdfPreviewOpen} onHide={() => setJsPdfPreviewOpen(false)} modal style={{ width: "90vw", height: "90vh" }} header="PDF Preview">
                <PDFViewer pdfUrl={pdfUrl} fileName={fileName} />
            </Dialog>
        </div>
    );
};

export default ProjectPage;
