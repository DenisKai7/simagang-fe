"use client";

import React from "react";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { Tag } from "primereact/tag";
import { Card } from "primereact/card";
import { Avatar } from "primereact/avatar";

const DetailInstitutionDialog = ({ visible, onHide, institution }) => {
    if (!institution) return null;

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

    const typeBodyTemplate = (type) => {
        const typeColors = {
            "Universitas": "success",
            "Institut": "info",
            "Sekolah Tinggi": "warning",
            "Politeknik": "danger"
        };
        return <Tag value={type} severity={typeColors[type] || "secondary"} className="text-sm" />;
    };

    const footer = (
        <div className="flex justify-content-end">
            <Button label="Tutup" icon="pi pi-times" className="p-button-text" onClick={onHide} />
        </div>
    );

    return (
        <Dialog
            header={`Detail Institusi - ${institution.name}`}
            visible={visible}
            onHide={onHide}
            footer={footer}
            style={{ width: "70vw" }}
            breakpoints={{ "960px": "85vw", "641px": "95vw" }}
        >
            <div className="grid">
                {/* Bagian Profil Institusi */}
                <div className="col-12">
                    <Card title="Informasi Institusi">
                        <div className="grid">
                            <div className="col-12 md:col-6">
                                <ul className="list-none p-0 m-0">
                                    <li className="mb-3"><strong>Nama Institusi:</strong> {institution.name}</li>
                                    <li className="mb-3">
                                        <strong>Tipe:</strong> {typeBodyTemplate(institution.type)}
                                    </li>
                                    <li className="mb-3"><strong>Email Institusi:</strong> {institution.email}</li>
                                    <li><strong>Alamat:</strong> {institution.address || "N/A"}</li>
                                </ul>
                            </div>
                            <div className="col-12 md:col-6">
                                <ul className="list-none p-0 m-0">
                                    <li className="mb-3"><strong>Dosen Pembimbing:</strong> {institution.lecturer_name}</li>
                                    <li className="mb-3"><strong>WhatsApp Supervisor:</strong> {institution.whatsapp_supervisor || "N/A"}</li>
                                    <li className="mb-3"><strong>NPM/NIM:</strong> {institution.student_id_number}</li>
                                </ul>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Bagian Profil Pengguna */}
                <div className="col-12">
                    <Card title="Profil Pengguna Terkait">
                        <div className="flex flex-column md:flex-row align-items-center gap-4">
                            <Avatar
                                image={institution.user_avatar}
                                label={institution.user_name ? institution.user_name[0].toUpperCase() : 'U'}
                                shape="square"
                                className="p-2 border-1 surface-border border-round"
                                style={{ width: '100px', height: '100px', fontSize: '40px' }}
                            />
                            <div className="flex-1">
                                <ul className="list-none p-0 m-0">
                                    <li className="mb-3"><strong>Nama Pengguna:</strong> {institution.user_name}</li>
                                    <li><strong>Email Pengguna:</strong> {institution.user_email}</li>
                                </ul>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Bagian Waktu */}
                <div className="col-12">
                    <Card title="Informasi Waktu">
                        <div className="grid">
                            <div className="col-12 md:col-6">
                                <ul className="list-none p-0 m-0">
                                    <li><strong>Dibuat:</strong> {formatDateTime(institution.created_at)}</li>
                                </ul>
                            </div>
                            <div className="col-12 md:col-6">
                                <ul className="list-none p-0 m-0">
                                    <li><strong>Diperbarui:</strong> {formatDateTime(institution.updated_at)}</li>
                                </ul>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        </Dialog>
    );
};

export default DetailInstitutionDialog;
