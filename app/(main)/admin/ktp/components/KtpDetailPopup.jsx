import React, { useState } from "react";
import { Dialog } from "primereact/dialog";
import { Tag } from "primereact/tag";
import { Divider } from "primereact/divider";
import { Button } from "primereact/button";

const KtpDetailPopup = ({ data, visible, onHide }) => {
    const [imageViewerOpen, setImageViewerOpen] = useState(false);

    if (!data) return null;// Format tanggal
    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        return new Date(dateString).toLocaleDateString("id-ID", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    };

    // Get file extension
    const getFileExtension = (filename) => {
        return filename ? filename.split(".").pop().toLowerCase() : "";
    };

    // Cek apakah file KTP adalah gambar
    const isImageFile = (filename) => {
        const ext = getFileExtension(filename);
        return ["jpg", "jpeg", "png", "gif", "bmp", "webp", "jfif"].includes(ext);
    };

    const renderDocumentPreview = (filePath) => {
        if (!filePath) {
            return (
                <div className="flex justify-content-center align-items-center text-center text-gray-500" style={{ height: "200px" }}>
                    <div>
                        <i className="pi pi-file text-4xl mb-3" />
                        <p className="text-lg">Tidak ada file KTP</p>
                    </div>
                </div>
            );
        }

        if (isImageFile(filePath)) {
            return (
                <div className="flex flex-column align-items-center gap-3">
                    <img
                        src={filePath.startsWith('http') ? filePath : `/${filePath}`}
                        alt="KTP"
                        style={{
                            maxWidth: "100%",
                            maxHeight: "300px",
                            objectFit: "contain",
                            border: "1px solid #e5e7eb",
                            borderRadius: "8px",
                            cursor: "pointer",
                            boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)"
                        }}                        onClick={() => setImageViewerOpen(true)}
                    />
                    <Button
                        label="Lihat Gambar Penuh"
                        icon="pi pi-eye"
                        className="p-button-sm p-button-outlined"
                        onClick={() => setImageViewerOpen(true)}
                    />
                </div>
            );
        }

        return (
            <div className="flex justify-content-center align-items-center text-center text-gray-500" style={{ height: "200px" }}>
                    <div>
                        <i className="pi pi-file text-4xl mb-3" />
                        <p className="text-lg">file KTP rusak atau format tidak sesuai</p>
                    </div>
                </div>
        );
    };

    // Footer dialog
    const footer = (
        <div>
            <Button
                label="Tutup"
                icon="pi pi-times"
                className="p-button-text"
                onClick={onHide}
            />
        </div>
    );

    return (
        <Dialog
            header="Detail KTP Pengguna"
            visible={visible}
            style={{ width: "42rem", maxWidth: "95vw" }}
            onHide={onHide}
            modal
            footer={footer}
            className="ktp-detail-dialog"
        >
            <div className="p-4">                {/* Informasi Utama */}
                <div className="grid mb-4">
                    <div className="col-12 md:col-6">
                        <div className="field">
                            <label className="font-semibold text-700 block mb-1">NIK</label>
                            <div className="text-900">{data.nik || "-"}</div>
                        </div>
                    </div>
                    <div className="col-12 md:col-6">
                        <div className="field">
                            <label className="font-semibold text-700 block mb-1">Jenis Kelamin</label>
                            <Tag
                                value={data.gender === "male" ? "Laki-laki" : "Perempuan"}
                                severity={data.gender === "male" ? "info" : "success"}
                            />
                        </div>
                    </div>
                    <div className="col-12 md:col-6">
                        <div className="field">
                            <label className="font-semibold text-700 block mb-1">Nama Lengkap</label>
                            <div className="text-900">{data.name || "-"}</div>
                        </div>
                    </div>
                    <div className="col-12 md:col-6">
                        <div className="field">
                            <label className="font-semibold text-700 block mb-1">Agama</label>
                            <div className="text-900">{data.religion || "-"}</div>
                        </div>
                    </div>
                    <div className="col-12 md:col-6">
                        <div className="field">
                            <label className="font-semibold text-700 block mb-1">Pekerjaan</label>
                            <div className="text-900">{data.occupation || "-"}</div>
                        </div>
                    </div>
                    <div className="col-12 md:col-6">
                        <div className="field">
                            <label className="font-semibold text-700 block mb-1">Status Perkawinan</label>
                            <div className="text-900">{data.marital_status || "-"}</div>
                        </div>
                    </div>
                    <div className="col-12 md:col-6">
                        <div className="field">
                            <label className="font-semibold text-700 block mb-1">Kewarganegaraan</label>
                            <div className="text-900">{data.citizenship || "-"}</div>
                        </div>
                    </div>
                </div>
                <Divider />

                {/* Informasi Kelahiran */}
                <div className="field mb-3">
                    <label className="font-semibold text-700 block mb-1">Tempat, Tanggal Lahir</label>
                    <div className="text-900">{data.birth_place || "-"}, {formatDate(data.birth_date)}</div>
                </div>

                <Divider />

                {/* Informasi Alamat */}
                <h4 className="mb-3 text-700">Informasi Alamat</h4>
                <div className="grid">
                    <div className="col-12 md:col-6">
                        <div className="field mb-2">
                            <label className="font-semibold text-600 block mb-1 text-sm">Alamat</label>
                            <div className="text-900">{data.address || "-"}</div>
                        </div>
                    </div>
                    <div className="col-12 md:col-6">
                        <div className="field mb-2">
                            <label className="font-semibold text-600 block mb-1 text-sm">RT/RW</label>
                            <div className="text-900">{data.rt_rw || "-"}</div>
                        </div>
                    </div>
                    <div className="col-12 md:col-6">
                        <div className="field mb-2">
                            <label className="font-semibold text-600 block mb-1 text-sm">Kelurahan</label>
                            <div className="text-900">{data.kelurahan || "-"}</div>
                        </div>
                    </div>
                    <div className="col-12 md:col-6">
                        <div className="field mb-2">
                            <label className="font-semibold text-600 block mb-1 text-sm">Kecamatan</label>
                            <div className="text-900">{data.kecamatan || "-"}</div>
                        </div>
                    </div>
                    <div className="col-12 md:col-6">
                        <div className="field mb-2">
                            <label className="font-semibold text-600 block mb-1 text-sm">Kota</label>
                            <div className="text-900">{data.city || "-"}</div>
                        </div>
                    </div>
                    <div className="col-12 md:col-6">
                        <div className="field mb-2">
                            <label className="font-semibold text-600 block mb-1 text-sm">Provinsi</label>
                            <div className="text-900">{data.province || "-"}</div>
                        </div>
                    </div>
                </div>                <Divider />                {/* File KTP */}
                <div className="field">
                    <label className="font-semibold text-700 block mb-2">File KTP</label>
                    {renderDocumentPreview(data.user_ktp_file_path)}
                </div>
            </div>            {/* Dialog untuk Pratinjau Gambar */}
            <Dialog
                header="Pratinjau KTP"
                visible={imageViewerOpen}
                onHide={() => setImageViewerOpen(false)}
                style={{ width: "90vw", height: "90vh" }}
                maximizable
                modal
            >
                {data.user_ktp_file_path && isImageFile(data.user_ktp_file_path) && (
                    <div className="flex justify-content-center align-items-center h-full">
                        <img
                            src={data.user_ktp_file_path.startsWith('http') ? data.user_ktp_file_path : `/${data.user_ktp_file_path}`}
                            alt="KTP"
                            style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                        />
                    </div>
                )}            </Dialog>

            <style jsx>{`
                .ktp-detail-dialog .p-dialog-header {
                    background: linear-gradient(90deg, var(--blue-500) 0%, var(--blue-700) 100%);
                    color: white;
                    border-top-left-radius: 6px;
                    border-top-right-radius: 6px;
                }

                .ktp-detail-dialog .p-dialog-header .p-dialog-title {
                    color: white;
                    font-weight: 600;
                }

                .ktp-detail-dialog .p-dialog-header-icon {
                    color: white !important;
                }

                .ktp-detail-dialog .p-dialog-header-icon:hover {
                    background-color: rgba(255, 255, 255, 0.1) !important;
                }
            `}</style>
        </Dialog>
    );
};

export default KtpDetailPopup;
