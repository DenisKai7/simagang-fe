"use client";

import React, { useState, useEffect } from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';

const FilePreviewModal = ({ file, onHide }) => {
    const [fileUrl, setFileUrl] = useState('');

    useEffect(() => {
        if (file) {
            const url = URL.createObjectURL(file);
            setFileUrl(url);

            // Cleanup function to revoke the object URL on component unmount
            return () => {
                URL.revokeObjectURL(url);
            };
        }
    }, [file]);

    if (!file) {
        return null;
    }

    const isPdf = file.type === 'application/pdf';
    const isImage = file.type.startsWith('image/');

    const footer = (
        <div>
            <Button label="Tutup" icon="pi pi-check" onClick={onHide} autoFocus />
        </div>
    );

    return (
        <Dialog
            header={`Preview: ${file.name}`}
            visible={!!file}
            style={{ width: '80vw', height: '90vh' }}
            maximizable
            modal
            onHide={onHide}
            footer={footer}
        >
            <div className="w-full h-full">
                {isPdf ? (
                    <object data={fileUrl} type="application/pdf" width="100%" height="100%">
                        <p>Browser Anda tidak mendukung preview PDF. Silakan unduh file untuk melihatnya.</p>
                    </object>
                ) : isImage ? (
                    <img src={fileUrl} alt={`Preview of ${file.name}`} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                ) : (
                    <div className="text-center p-4">
                        <i className="pi pi-file text-6xl mb-3"></i>
                        <h4>Preview tidak tersedia untuk tipe file ini.</h4>
                        <p>Nama File: {file.name}</p>
                    </div>
                )}
            </div>
        </Dialog>
    );
};

export default FilePreviewModal;