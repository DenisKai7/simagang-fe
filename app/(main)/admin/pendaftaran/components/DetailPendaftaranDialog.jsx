"use client";

import React, { useState } from "react";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { Tag } from "primereact/tag";
import { Card } from "primereact/card";
import { TabView, TabPanel } from "primereact/tabview";
import { Avatar } from "primereact/avatar";
import dynamic from "next/dynamic";

const PDFViewer = dynamic(() => import("../../../Export/PDFViewer"), { ssr: false });

// Objek untuk memusatkan logika status, membuat kode lebih bersih
const registrationStatusMap = {
    pending: { text: "Pending", severity: "warning" },
    approved: { text: "Disetujui", severity: "success" },
    rejected: { text: "Ditolak", severity: "danger" }
};

const internshipStatusMap = {
    belum_mulai: { text: "Belum Mulai", severity: "secondary" },
    dalam_magang: { text: "Dalam Magang", severity: "info" },
    lulus: { text: "Lulus", severity: "success" },
    tidak_lulus: { text: "Tidak Lulus", severity: "danger" }
};


const DetailPendaftaranDialog = ({ visible, onHide, registration }) => {
    const [docViewerOpen, setDocViewerOpen] = useState(false);
    const [currentDoc, setCurrentDoc] = useState({ type: "", path: "" });

    if (!registration) return null;

    // --- Helper Functions ---
    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        return new Date(dateString).toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        });
    };

    const formatDateTime = (dateString) => {
        if (!dateString) return "N/A";
        return new Date(dateString).toLocaleString("id-ID", {
            day: "2-digit",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    const getFileExtension = (filename) => {
        return filename ? filename.split(".").pop().toLowerCase() : "";
    };

    const isImageFile = (filename) => {
        const ext = getFileExtension(filename);
        return ["jpg", "jpeg", "png", "gif", "bmp", "webp", "jfif"].includes(ext);
    };

    const isPdfFile = (filename) => {
        return getFileExtension(filename) === "pdf";
    };

    const openDocumentViewer = (filePath, fileType) => {
        if (!filePath) return;
        setCurrentDoc({ type: fileType, path: filePath });
        setDocViewerOpen(true);
    };

    const renderDocumentPreview = (filePath, fileType) => {
        if (!filePath) {
            return (
                <div className="flex justify-content-center align-items-center text-center text-gray-500" style={{ height: "150px" }}>
                    <div>
                        <i className="pi pi-file-excel text-3xl mb-2" />
                        <p>Tidak ada dokumen</p>
                    </div>
                </div>
            );
        }

        if (isImageFile(filePath)) {
            return (
                <div className="flex flex-column align-items-center gap-2">
                    <img
                        src={filePath}
                        alt={`Preview ${fileType}`}
                        style={{ maxWidth: "100%", maxHeight: "150px", objectFit: "contain", border: "1px solid #e5e7eb", borderRadius: "8px", cursor: "pointer" }}
                        onClick={() => openDocumentViewer(filePath, fileType)}
                    />
                    <Button label="Lihat Gambar" icon="pi pi-eye" className="p-button-sm p-button-outlined" onClick={() => openDocumentViewer(filePath, fileType)} />
                </div>
            );
        }

        if (isPdfFile(filePath)) {
            return (
                <div className="flex flex-column align-items-center gap-2">
                    <div className="flex justify-content-center align-items-center w-full" style={{ height: "150px", border: "2px dashed #e5e7eb", borderRadius: "8px", backgroundColor: "#f9fafb" }}>
                        <i className="pi pi-file-pdf" style={{ fontSize: "3rem", color: "#ef4444" }} />
                    </div>
                    <Button label="Lihat PDF" icon="pi pi-eye" className="p-button-sm p-button-outlined" onClick={() => openDocumentViewer(filePath, fileType)} />
                </div>
            );
        }

        return (
            <div className="flex flex-column align-items-center gap-2">
                <div className="flex justify-content-center align-items-center w-full" style={{ height: "150px", border: "2px dashed #e5e7eb", borderRadius: "8px", backgroundColor: "#f9fafb" }}>
                    <i className="pi pi-file" style={{ fontSize: "3rem", color: "#6b7280" }} />
                </div>
                <Button label="Download Dokumen" icon="pi pi-download" className="p-button-sm p-button-outlined" onClick={() => window.open(filePath, "_blank")} />
            </div>
        );
    };

    const footer = (
        <div className="flex justify-content-end">
            <Button label="Tutup" icon="pi pi-times" className="p-button-text" onClick={onHide} />
        </div>
    );

    return (
        <>
            <Dialog header={`Detail Pendaftaran - ${registration.user_name}`} visible={visible} onHide={onHide} footer={footer} style={{ width: "70vw" }} breakpoints={{ "960px": "85vw", "641px": "95vw" }}>
                <div className="grid">
                    {/* Bagian Profil Pendaftar dengan Foto */}
                    <div className="col-12">
                        <Card title="Profil Pendaftar">
                            <div className="flex flex-column md:flex-row align-items-center gap-4">
                                <Avatar
                                    image={registration.user_avatar}
                                    label={registration.user_name ? registration.user_name[0].toUpperCase() : 'P'}
                                    shape="square"
                                    className="p-2 border-1 surface-border border-round"
                                    style={{ width: '120px', height: '120px', fontSize: '50px' }}
                                />
                                <div className="flex-1">
                                    <ul className="list-none p-0 m-0">
                                        <li className="mb-3"><strong>Nama:</strong> {registration.user_name}</li>
                                        <li className="mb-3"><strong>Email:</strong> {registration.user_email}</li>
                                        <li className="mb-3"><strong>Institusi:</strong> {registration.institution_name || "N/A"}</li>
                                        <li><strong>NPM/NIM:</strong> {registration.npm || "N/A"}</li>
                                    </ul>
                                </div>
                            </div>
                        </Card>
                    </div>

                    {/* Bagian Detail Magang (Tanggal) */}
                    <div className="col-12 md:col-6">
                        <Card title="Detail Magang" className="h-full">
                            <ul className="list-none p-0 m-0">
                                <li className="mb-3"><strong>Tanggal Mulai:</strong> {formatDate(registration.start_date)}</li>
                                <li><strong>Tanggal Selesai:</strong> {formatDate(registration.end_date)}</li>
                            </ul>
                        </Card>
                    </div>

                    {/* Bagian Status */}
                    <div className="col-12 md:col-6">
                        <Card title="Status Pendaftaran" className="h-full">
                            <ul className="list-none p-0 m-0">
                                <li className="mb-3">
                                    <strong>Status:</strong>
                                    <Tag
                                        value={registrationStatusMap[registration.status]?.text || registration.status}
                                        severity={registrationStatusMap[registration.status]?.severity || "secondary"}
                                    />
                                </li>
                                <li className="mb-3">
                                    <strong>Status Magang:</strong>{" "}
                                    <Tag
                                        value={internshipStatusMap[registration.status_magang || 'belum_mulai']?.text}
                                        severity={internshipStatusMap[registration.status_magang || 'belum_mulai']?.severity}
                                    />
                                </li>
                                <li className="mb-3">
                                    <strong>Disetujui Oleh:</strong> {registration.approved_by_name || "N/A"}
                                </li>
                                <li>
                                    <strong>Tanggal Disetujui:</strong> {formatDateTime(registration.approved_at)}
                                </li>
                            </ul>
                        </Card>
                    </div>

                    {/* Bagian Dokumen */}
                    <div className="col-12">
                        <Card title="Dokumen Pendukung" className="mb-3">
                            <TabView>
                                <TabPanel header="KTP">{renderDocumentPreview(registration.ktp_file_path, "KTP")}</TabPanel>
                                <TabPanel header="CV">{renderDocumentPreview(registration.cv_file_path, "CV")}</TabPanel>
                                <TabPanel header="Sertifikat">{renderDocumentPreview(registration.certificate_file_path, "Sertifikat")}</TabPanel>
                                <TabPanel header="Proposal">{renderDocumentPreview(registration.proposal_file_path, "Proposal")}</TabPanel>
                            </TabView>
                        </Card>
                    </div>

                    {/* Bagian Catatan Admin */}
                    <div className="col-12">
                        <Card title="Catatan Admin">
                            <div>
                                {registration.admin_notes ? (
                                    <p className="m-0 text-justify" style={{ whiteSpace: "pre-wrap" }}>
                                        {registration.admin_notes}
                                    </p>
                                ) : (
                                    <p className="m-0 text-gray-500">Tidak ada catatan dari admin.</p>
                                )}
                            </div>
                        </Card>
                    </div>
                </div>
            </Dialog>

            {/* Dialog untuk Pratinjau Dokumen */}
            <Dialog header={`Pratinjau Dokumen: ${currentDoc.type}`} visible={docViewerOpen} onHide={() => setDocViewerOpen(false)} style={{ width: "90vw", height: "90vh" }} maximizable modal>
                {currentDoc.path && isImageFile(currentDoc.path) && (
                    <div className="flex justify-content-center align-items-center h-full">
                        <img src={currentDoc.path} alt={`Dokumen ${currentDoc.type}`} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
                    </div>
                )}
                {currentDoc.path && isPdfFile(currentDoc.path) && <PDFViewer pdfUrl={currentDoc.path} fileName={`${currentDoc.type}.pdf`} />}
            </Dialog>
        </>
    );
};

export default DetailPendaftaranDialog;
