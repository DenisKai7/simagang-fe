"use client";

import React, { useState, useRef } from 'react';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { Dialog } from 'primereact/dialog';
import dynamic from 'next/dynamic';

// Dynamic import for PDF viewer
const PDFViewer = dynamic(() => import("../../../Export/PDFViewer"), { ssr: false });

const CustomFileUpload = ({ file, setFile, label, required, accept, existingFileUrl }) => {
    const [isDragging, setIsDragging] = useState(false);
    const [previewVisible, setPreviewVisible] = useState(false);
    const [previewType, setPreviewType] = useState(''); // 'pdf' or 'image'
    const [previewUrl, setPreviewUrl] = useState('');
    const [previewFileName, setPreviewFileName] = useState('');
    const fileInputRef = useRef(null);

    const getFileIcon = (fileType) => {
        if (fileType && fileType.includes('pdf')) return 'pi pi-file-pdf text-red-500';
        if (fileType && fileType.startsWith('image/')) return 'pi pi-image text-blue-500';
        return 'pi pi-file text-gray-500';
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleDragEnter = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setFile(e.dataTransfer.files[0]);
        }
    };

    const triggerFileSelect = () => {
        fileInputRef.current.click();
    };

    const handlePreview = (fileToPreview, fileName) => {
        if (!fileToPreview) return;

        const fileType = fileToPreview.type || '';
        const fileUrl = fileToPreview instanceof File ? URL.createObjectURL(fileToPreview) : fileToPreview;

        if (fileType.includes('pdf') || fileName?.toLowerCase().endsWith('.pdf')) {
            setPreviewType('pdf');
        } else if (fileType.startsWith('image/') || fileName?.toLowerCase().match(/\.(jpg|jpeg|png|gif)$/)) {
            setPreviewType('image');
        } else {
            // Jika tipe file tidak didukung untuk preview, buka di tab baru
            window.open(fileUrl, '_blank');
            return;
        }

        setPreviewUrl(fileUrl);
        setPreviewFileName(fileName || fileToPreview.name || 'File Preview');
        setPreviewVisible(true);
    };

    const closePreview = () => {
        setPreviewVisible(false);
        if (previewUrl && previewUrl.startsWith('blob:')) {
            URL.revokeObjectURL(previewUrl);
        }
        setPreviewUrl('');
        setPreviewFileName('');
        setPreviewType('');
    };

    const containerBaseClasses = "border-2 border-round p-4 text-center flex flex-column justify-content-center align-items-center transition-all transition-duration-300 cursor-pointer h-full";    const renderFileDisplay = () => {
        // Debug logs
        console.log('CustomFileUpload render:', {
            file: file?.name,
            existingFileUrl,
            hasFile: !!file,
            hasExistingUrl: !!existingFileUrl
        });

        // Prioritize new file over existing file
        if (file) {
            return (
                <div className={`${containerBaseClasses} border-solid border-green-500 bg-green-50`}>
                    <i className={`${getFileIcon(file.type)} text-4xl mb-2`}></i>
                    <p className="font-semibold text-sm text-green-800 text-ellipsis overflow-hidden white-space-nowrap w-full" title={file.name}>
                        {file.name}
                    </p>
                    <Tag className="my-2" severity="success" value={`${(file.size / 1024).toFixed(1)} KB`} />
                    <div className="flex gap-2 mt-2">
                        <Button type="button" icon="pi pi-eye" rounded outlined size="small" className="p-1" onClick={() => handlePreview(file)} tooltip="Preview" />
                        <Button type="button" icon="pi pi-times" rounded outlined severity='danger' size="small" className="p-1" onClick={() => setFile(null)} tooltip="Hapus" />
                    </div>
                </div>
            );
        }

        // Only show existing file if no new file is selected
        if (existingFileUrl) {
            const fileName = existingFileUrl.split('/').pop() || 'File yang sudah ada';
            const isImage = fileName.toLowerCase().match(/\.(jpg|jpeg|png|gif)$/);
            const isPdf = fileName.toLowerCase().endsWith('.pdf');
            return (
                <div className={`${containerBaseClasses} border-solid border-blue-500 bg-blue-50`}>
                    <i className={`${isPdf ? 'pi pi-file-pdf text-red-500' : isImage ? 'pi pi-image text-blue-500' : 'pi pi-file text-gray-500'} text-4xl mb-2`}></i>
                    <p className="font-semibold text-sm text-blue-800 text-ellipsis overflow-hidden white-space-nowrap w-full" title={fileName}>
                        {fileName}
                    </p>
                    <Tag className="my-2" severity="info" value="File Tersimpan" />
                    <div className="flex gap-2 mt-2">
                        <Button type="button" icon="pi pi-eye" rounded outlined size="small" className="p-1" onClick={() => handlePreview(existingFileUrl, fileName)} tooltip="Preview File" />
                        <Button type="button" icon="pi pi-upload" rounded outlined severity='info' size="small" className="p-1" onClick={triggerFileSelect} tooltip="Ganti File" />
                    </div>
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        className="hidden"
                        accept={accept}
                    />
                </div>
            );
        }

        // Show upload area if no file is selected
        return (
            <div
                className={`${containerBaseClasses} ${isDragging ? 'border-primary bg-primary-reverse' : 'border-dashed border-gray-400 hover:border-primary'}`}
                onClick={triggerFileSelect}
                onDragEnter={handleDragEnter}
                onDragOver={handleDragEnter}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
            >
                <i className="pi pi-upload text-4xl text-gray-500 mb-2"></i>
                <span className="font-bold text-gray-700">{label}{required && ' *'}</span>
                <span className="text-sm text-gray-500">Pilih atau jatuhkan file</span>
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept={accept}
                />
            </div>
        );
    };    return (
        <>
            {renderFileDisplay()}

            {/* --- DIALOG PREVIEW (HANYA SATU BLOK) --- */}
            <Dialog
                header={`Preview: ${previewFileName}`}
                visible={previewVisible}
                onHide={closePreview}
                modal
                maximizable
                style={previewType === 'pdf' ? { width: '90vw', height: '90vh' } : { width: '80vw', maxWidth: '800px' }}
                contentStyle={previewType === 'image' ? { textAlign: 'center' } : {}}
            >
                {previewType === 'pdf' && <PDFViewer pdfUrl={previewUrl} fileName={previewFileName} />}
                {previewType === 'image' && (
                    <img
                        src={previewUrl}
                        alt={previewFileName}
                        style={{ maxWidth: '100%', maxHeight: '70vh', objectFit: 'contain' }}
                    />
                )}
            </Dialog>
        </>
    );
};

export default CustomFileUpload;
