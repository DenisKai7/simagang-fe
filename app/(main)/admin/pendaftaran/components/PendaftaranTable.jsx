"use client";

import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { Tag } from "primereact/tag";
import { useState, useEffect, useMemo, useRef } from "react";
import { FilterMatchMode } from "primereact/api";
import { Dropdown } from "primereact/dropdown";

const PendaftaranTable = ({ registrations, loading, onDetail, onDelete, selectedRegistrations = [], onSelectionChange = () => {}, onSearch = () => {}, searchText = "" }) => {
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
        status: { value: null, matchMode: FilterMatchMode.EQUALS },
        institution_name: { value: null, matchMode: FilterMatchMode.EQUALS }
    });
    const [globalFilterValue, setGlobalFilterValue] = useState(searchText);
    const [selectedStatus, setSelectedStatus] = useState(null);
    const [selectedInstitution, setSelectedInstitution] = useState(null);
    const dataTableRef = useRef(null);

    const institutionOptions = useMemo(() => {
        if (!registrations) return [];
        const institutions = [...new Set(registrations.map(item => item.institution_name).filter(Boolean))];
        return institutions.map(institution => ({ label: institution, value: institution }));
    }, [registrations]);

    useEffect(() => {
        setGlobalFilterValue(searchText);
        setFilters((prev) => ({
            ...prev,
            global: { value: searchText, matchMode: FilterMatchMode.CONTAINS }
        }));
    }, [searchText]);

    const onGlobalFilterChange = (e) => {
        const value = e.target.value;
        setGlobalFilterValue(value);
        onSearch(value);
    };

    const onFilterChange = (e, filterKey) => {
        const value = e.value;
        let _filters = { ...filters };
        _filters[filterKey].value = value;
        setFilters(_filters);

        if (filterKey === 'status') {
            setSelectedStatus(value);
        } else if (filterKey === 'institution_name') {
            setSelectedInstitution(value);
        }
    };

    const handleSelectionChange = (e) => {
        onSelectionChange(e.value);
    };

    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        return new Date(dateString).toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const statusBodyTemplate = (rowData) => {
        const statusMap = {
            pending: { text: "Pending", severity: "warning" },
            approved: { text: "Approved", severity: "success" },
            rejected: { text: "Rejected", severity: "danger" }
        };
        const status = statusMap[rowData.status] || { text: rowData.status, severity: "secondary" };
        return <Tag value={status.text} severity={status.severity} className="text-sm" />;
    };

    const statusMagangBodyTemplate = (rowData) => {
        const statusColors = {
            dalam_magang: "info",
            lulus: "success",
            tidak_lulus: "danger"
        };
        const statusText = rowData.status_magang ? rowData.status_magang.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()) : "Belum Mulai";
        return <Tag value={statusText} severity={statusColors[rowData.status_magang] || "secondary"} className="text-sm" />;
    };

    const actionBodyTemplate = (rowData) => (
        <div className="flex gap-2 justify-content-center">
            <Button icon="pi pi-eye" rounded outlined className="p-button-sm" onClick={() => onDetail(rowData)} tooltip="Lihat Detail" />
            <Button icon="pi pi-trash" rounded outlined severity="danger" className="p-button-sm" onClick={() => onDelete(rowData)} tooltip="Hapus" disabled={rowData.status !== 'rejected'} />
        </div>
    );

    const statusOptions = [
        { label: "Semua Status", value: null },
        { label: "Pending", value: "pending" },
        { label: "Approved", value: "approved" },
        { label: "Rejected", value: "rejected" }
    ];

    const header = (
        <div className="flex flex-wrap align-items-center justify-content-between gap-2">
            <span className="text-xl font-bold">Manajemen Pendaftaran</span>
            <div className="flex gap-2 items-center">
                <Dropdown
                    value={selectedStatus}
                    options={statusOptions}
                    onChange={(e) => onFilterChange(e, 'status')}
                    placeholder="Status"
                    showClear
                />
                <Dropdown
                    value={selectedInstitution}
                    options={institutionOptions}
                    onChange={(e) => onFilterChange(e, 'institution_name')}
                    placeholder="Institusi"
                     className="w-10rem"
                    showClear
                />
                <span className="p-input-icon-left">
                    <i className="pi pi-search" />
                    <InputText value={globalFilterValue} onChange={onGlobalFilterChange} placeholder="Cari Nama/Institusi" className="w-16rem"/>
                </span>
            </div>
        </div>
    );    return (
        <div>
            <DataTable
                ref={dataTableRef}
                value={registrations}
                selection={selectedRegistrations}
                onSelectionChange={handleSelectionChange}
                dataKey="id"
                paginator
                rows={10}
                loading={loading}
                emptyMessage="Tidak ada data pendaftaran."
                filters={filters}
                globalFilterFields={["user_name", "institution_name"]}
                className="border-round-lg"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                currentPageReportTemplate="Menampilkan {first} hingga {last} dari {totalRecords} pendaftaran"
                rowsPerPageOptions={[5, 10, 25]}
                header={header}
                selectionMode="multiple"
            >
                <Column selectionMode="multiple" headerStyle={{ width: "3rem" }} />
                <Column field="user_name" header="Nama" />
                <Column field="institution_name" header="Institusi" />
                <Column field="created_at" header="Tanggal" body={(rowData) => formatDate(rowData.created_at)} style={{ width: "120px" }} sortable/>
                <Column field="status" header="Status Pendaftaran" body={statusBodyTemplate} style={{ width: "120px" }} align="center" headerStyle={{ textAlign: 'center' }}/>
                <Column field="status_magang" header="Status Magang" body={statusMagangBodyTemplate} style={{ minWidth: "150px" }} align="center" headerStyle={{ textAlign: 'center' }}/>
                <Column header="Aksi" body={actionBodyTemplate} style={{ minWidth: "8rem"}} align="center" headerStyle={{ textAlign: 'center' }} />
            </DataTable>
        </div>
    );
};

export default PendaftaranTable;
