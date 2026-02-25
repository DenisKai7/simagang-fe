"use client";

import React, { useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { FilterMatchMode } from 'primereact/api';
import { Dropdown } from 'primereact/dropdown';
import { Dialog } from 'primereact/dialog';
import dynamic from 'next/dynamic';

const PDFViewer = dynamic(() => import("../../../Export/PDFViewer"), { ssr: false });

const CertificateTable = ({ certificates, selectedCertificates, onSelectionChange, loading, onDelete }) => {
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
        issued_by_name: { value: null, matchMode: FilterMatchMode.CONTAINS }
    });
    const [globalFilterValue, setGlobalFilterValue] = useState('');
    const [pdfViewerOpen, setPdfViewerOpen] = useState(false);
    const [currentPdfUrl, setCurrentPdfUrl] = useState('');
    const [currentCertificateName, setCurrentCertificateName] = useState('');

    // Create unique issued by options from certificates data
    const uniqueIssuedBy = Array.from(new Set(certificates.map(item => item.issued_by_name).filter(Boolean)));
    const issuedByOptions = [
        { label: 'All Issuers', value: null },
        ...uniqueIssuedBy.map(issuer => ({ label: issuer, value: issuer }))
    ];

    const [issuedByFilterValue, setIssuedByFilterValue] = useState('');

    const onGlobalFilterChange = (e) => {
        const value = e.target.value;
        let _filters = { ...filters };
        _filters['global'].value = value;
        setFilters(_filters);
        setGlobalFilterValue(value);
    };    const onIssuedByFilterChange = (e) => {
        const value = e.value;
        let _filters = { ...filters };
        _filters['issued_by_name'].value = value;
        setFilters(_filters);
        setIssuedByFilterValue(value);
    };

     const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        return new Date(dateString).toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const certificateNumberBodyTemplate = (rowData) => {
        return `${rowData.certificate_prefix}/${String(rowData.certificate_sequence).padStart(3, '0')}`;
    };

    const actionBodyTemplate = (rowData) => (
        <div className="flex gap-2 justify-content-center">
            <Button
                icon="pi pi-eye"
                rounded
                outlined
                tooltip="View Certificate"
                onClick={() => {
                    setCurrentPdfUrl(rowData.file_url);
                    setCurrentCertificateName(`Certificate - ${rowData.user_name}`);
                    setPdfViewerOpen(true);
                }}
            />
            <Button
                icon="pi pi-trash"
                rounded
                outlined
                severity="danger"
                tooltip="Delete"
                onClick={() => onDelete(rowData)}
            />
        </div>
    );const header = (
        <div className="flex flex-wrap align-items-center justify-content-between gap-2">
            <span className="text-xl font-bold">Daftar Sertifikat Terbit</span>
            <div className="flex gap-2 items-center">
                <Dropdown
                    value={filters.issued_by_name.value}
                    options={issuedByOptions}
                    onChange={onIssuedByFilterChange}
                    placeholder="Penerbit"
                    showClear
                    className="w-12rem"
                />
                <span className="p-input-icon-left">
                    <i className="pi pi-search" />
                    <InputText
                        value={globalFilterValue}
                        onChange={onGlobalFilterChange}
                        placeholder="Cari sertifikat..."
                        className="w-16rem"
                    />
                </span>
            </div>
        </div>
    );const filteredCertificates = certificates.filter(item => {
        let issuedByMatch = filters.issued_by_name.value ? item.issued_by_name === filters.issued_by_name.value : true;
        let globalMatch = filters.global.value ? (
            (item.user_name && item.user_name.toLowerCase().includes(filters.global.value.toLowerCase())) ||
            (item.certificate_prefix && item.certificate_prefix.toLowerCase().includes(filters.global.value.toLowerCase())) ||
            (item.issued_by_name && item.issued_by_name.toLowerCase().includes(filters.global.value.toLowerCase()))
        ) : true;
        return issuedByMatch && globalMatch;
    });    return (
        <>
            <DataTable
                value={filteredCertificates}
                loading={loading}
                selection={selectedCertificates}
                onSelectionChange={(e) => onSelectionChange(e.value)}
                dataKey="id"
                paginator
                rows={10}
                emptyMessage="Tidak ada sertifikat ditemukan."
                className="border-round-lg"
                header={header}
            >
                <Column selectionMode="multiple" headerStyle={{ width: '3rem' }} />
                <Column field="user_name" header="Nama Penerima" />
                <Column field="description" header="Deskripsi" />
                <Column header="Nomor Sertifikat" body={certificateNumberBodyTemplate} />
                <Column field="issued_date" header="Tanggal" body={(rowData) => formatDate(rowData.issued_date)} sortable />
                <Column field="issued_by_name" header="Penerbit" />
                <Column header="Aksi" body={actionBodyTemplate} align='center' style={{ minWidth: "8rem"}} headerStyle={{ textAlign: 'center' }}/>
            </DataTable>

            {/* PDF Viewer Dialog */}
            <Dialog
                header={`Pratinjau: ${currentCertificateName}`}
                visible={pdfViewerOpen}
                onHide={() => setPdfViewerOpen(false)}
                style={{ width: "90vw", height: "90vh" }}
                maximizable
                modal
            >
                {currentPdfUrl && (
                    <PDFViewer
                        pdfUrl={currentPdfUrl}
                        fileName={`${currentCertificateName}.pdf`}
                    />
                )}
            </Dialog>
        </>
    );
};

export default CertificateTable;
