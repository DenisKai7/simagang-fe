"use client";

import React from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';

const ConfirmationDialog = ({ visible, onHide, user, onConfirm, loading }) => {
    const footer = (
        <div>
            <Button label="Batal" icon="pi pi-times" onClick={onHide} className="p-button-text" />
            <Button label="Ya, Buat Sertifikat" icon="pi pi-check" onClick={onConfirm} loading={loading} autoFocus />
        </div>
    );

    return (
        <Dialog
            header="Konfirmasi Pembuatan Sertifikat"
            visible={visible}
            style={{ width: '500px' }}
            onHide={onHide}
            modal
            footer={footer}
        >
            <div className="p-4">
                <div className="flex align-items-center mb-4">
                    <i className="pi pi-exclamation-triangle text-orange-500 text-2xl mr-3"></i>
                    <span className="text-lg font-semibold">Pastikan Data Anda Benar</span>
                </div>

                <div className="mb-4">
                    <p className="mb-3">Sertifikat akan dibuat dengan nama:</p>
                    <div className="p-3 bg-blue-50 border-round border-left-3 border-blue-500">
                        <p className="text-xl font-bold text-blue-800 m-0">{user?.name}</p>
                    </div>
                </div>

                <div className="text-sm text-gray-600">
                    <p className="mb-2">⚠️ <strong>Penting:</strong></p>
                    <ul className="list-disc pl-4 mb-0">
                        <li>Pastikan nama lengkap Anda sudah benar</li>
                        <li>Sertifikat hanya dapat dibuat <strong>satu kali</strong></li>
                        <li>Nama yang tertera tidak dapat diubah setelah sertifikat dibuat</li>
                    </ul>
                </div>
            </div>
        </Dialog>
    );
};

export default ConfirmationDialog;
