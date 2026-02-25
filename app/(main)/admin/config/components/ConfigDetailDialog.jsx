"use client";

import React from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { Divider } from 'primereact/divider';
import Image from 'next/image';
import { Tag } from 'primereact/tag';

const ConfigDetailDialog = ({ visible, onHide, config }) => {
    if (!config) return null;

    // Header dialog yang lebih menarik
    const dialogHeader = (
        <div className="flex align-items-center gap-2">
            <span className="font-bold text-2xl">Detail Konfigurasi</span>
        </div>
    );

    const dialogFooter = (
        <div>
            <Button
                label="Tutup"
                icon="pi pi-times"
                onClick={onHide}
                className="p-button-outlined p-button-secondary text-primary"
            />
        </div>
    );

    return (
        <Dialog
            header={dialogHeader}
            visible={visible}
            style={{ width: '55vw', minWidth: '300px', maxWidth: '700px' }}
            onHide={onHide}
            modal
            footer={dialogFooter}
            className="p-4 shadow-5"
            breakpoints={{ '960px': '75vw', '641px': '90vw' }}
        >
            {/* Bagian informasi konfigurasi dengan status */}
            <div className="mb-4">
                <div className="flex align-items-center justify-content-between mb-2">
                    <div className="text-900 font-medium text-xl">{config.config_name}</div>
                </div>
                <div className="text-600 text-sm">Detail konfigurasi sertifikat yang digunakan pada sistem</div>
            </div>

            {/* Grid layout untuk data */}
            <div className="grid formgrid p-fluid">
                <div className="field col-12 md:col-6 mb-3">
                    <label className="text-sm font-semibold text-600 mb-1">Nama Perusahaan</label>
                    <p className="m-0 text-900 text-lg font-medium">{config.company_name || '-'}</p>
                </div>

                <div className="field col-12 md:col-6 mb-3">
                    <label className="text-sm font-semibold text-600 mb-1">Nama Pimpinan</label>
                    <p className="m-0 text-900 text-lg font-medium">{config.leader_name || '-'}</p>
                </div>

                <div className="field col-12 md:col-6 mb-3">
                    <label className="text-sm font-semibold text-600 mb-1">Prefix Sertifikat</label>
                    <p className="m-0 text-900 text-lg font-medium">{config.certificate_prefix || '-'}</p>
                </div>

                <div className="field col-12 md:col-6 mb-3">
                    <label className="text-sm font-semibold text-600 mb-1">Urutan Sertifikat Saat Ini</label>
                    <p className="m-0 text-900 text-lg font-medium">{config.current_sequence || 0}</p>
                </div>

                 <div className="field col-12 md:col-6 mb-3">
                    <label className="text-sm font-semibold text-600 mb-1">Status</label>
                    <div>
                        <Tag
                            value={config.is_active ? "Aktif" : "Tidak Aktif"}
                            severity={config.is_active ? "success" : "warning"}
                            className="text-sm py-1"
                        />
                    </div>
                </div>

                <div className="field col-12 mb-4">
                    <label className="text-sm font-semibold text-600 mb-1">Deskripsi Konfigurasi</label>
                    <div className="p-3 border-1 surface-border border-round surface-card" style={{ lineHeight: '1.5' }}>
                        {config.description || 'Tidak ada deskripsi'}
                    </div>
                </div>
            </div>

            {/* Pemisah antara teks dan gambar */}
            <Divider align="center" className="my-3">
                <span className="px-3 text-sm text-600 font-semibold">Aset Visual</span>
            </Divider>

            {/* Bagian Gambar dengan layout yang lebih baik dan proporsional */}
            <div className="grid">
                <div className="col-12 md:col-6 mb-3 md:mb-0">
                    <div className="font-semibold mb-2 text-center">Logo Perusahaan</div>
                    <div className="flex justify-content-center">
                        <div className="border-2 surface-border border-round p-2 flex align-items-center justify-content-center" style={{ width: '160px', height: '160px' }}>
                            <Image
                                src={config.company_logo_url || '/placeholder-logo.png'}
                                alt="Logo Perusahaan"
                                width={140}
                                height={140}
                                className="border-round"
                                style={{ objectFit: 'contain', maxWidth: '100%', maxHeight: '100%' }}
                            />
                        </div>
                    </div>
                </div>

                <div className="col-12 md:col-6">
                    <div className="font-semibold mb-2 text-center">Gambar Latar Sertifikat</div>
                    <div className="flex justify-content-center">
                        <div className="border-2 surface-border border-round p-2 flex align-items-center justify-content-center" style={{ width: '240px', height: '160px' }}>
                            <Image
                                src={config.background_image_url || '/placeholder-bg.png'}
                                alt="Gambar Latar"
                                width={220}
                                height={140}
                                className="border-round"
                                style={{ objectFit: 'cover', maxWidth: '100%', maxHeight: '100%' }}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </Dialog>
    );
};

export default ConfigDetailDialog;
