"use client";

import React, { useState, useMemo } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { FilterMatchMode } from 'primereact/api';

const LogbookTable = ({
    logbooks,
    loading,
    onAdd,
    onEdit,
    onDelete,
    onView,
    selectedLogbooks = [],
    onSelectionChange = () => {}
}) => {    // --- State untuk Filter ---
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
        status: { value: null, matchMode: FilterMatchMode.EQUALS },
        attendance: { value: null, matchMode: FilterMatchMode.EQUALS },
    });
    const [globalFilterValue, setGlobalFilterValue] = useState('');
    const [selectedStatus, setSelectedStatus] = useState(null);
    const [selectedAttendance, setSelectedAttendance] = useState(null);

    // --- Opsi untuk Dropdown Filter ---
    const statusOptions = [
        { label: "Semua Status", value: null },
        { label: "Pending", value: "pending" },
        { label: "Validated", value: "validated" },
        { label: "Rejected", value: "rejected" },
    ];
    const attendanceOptions = [
        { label: "Semua Kehadiran", value: null },
        { label: "WFO", value: "wfo" },
        { label: "WFH", value: "wfh" },
        { label: "Sakit", value: "sick" },
        { label: "Izin", value: "leave" },
    ];

    // --- Handlers untuk Perubahan Filter ---
    const onGlobalFilterChange = (e) => {
        const value = e.target.value;
        let _filters = { ...filters };
        _filters['global'].value = value;
        setFilters(_filters);
        setGlobalFilterValue(value);
    };    const onFilterChange = (e, filterName) => {
        const value = e.value;
        let _filters = { ...filters };
        _filters[filterName].value = value;
        setFilters(_filters);

        if (filterName === 'status') {
            setSelectedStatus(value);
        } else if (filterName === 'attendance') {
            setSelectedAttendance(value);
        }
    };

    // --- Helper Functions & Templates ---
    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        return new Date(dateString).toLocaleDateString("id-ID", {
            year: "numeric",
            month: "short",
            day: "numeric"
        });
    };
    const attendanceBodyTemplate = (rowData) => {
        const attendanceMap = {
            wfo: { text: "WFO", severity: "success" },
            wfh: { text: "WFH", severity: "info" },
            sick: { text: "Sakit", severity: "danger" },
            leave: { text: "Izin", severity: "warning" },
        };
        const attendance = attendanceMap[rowData.attendance] || { text: rowData.attendance, severity: "secondary" };
        return <Tag severity={attendance.severity} value={attendance.text} />;
    };

    const statusBodyTemplate = (rowData) => {
        const statusMap = {
            validated: { text: "Validated", severity: "success" },
            pending: { text: "Pending", severity: "warning" },
            rejected: { text: "Rejected", severity: "danger" },
        };
        const status = statusMap[rowData.status] || { text: rowData.status, severity: "info" };
        return <Tag severity={status.severity} value={status.text} />;
    };

    const actionsBodyTemplate = (rowData) => {
        const isActionable = rowData.status === 'pending';
        return (
            <div className="flex gap-2 justify-content-center">
                <Button icon="pi pi-eye" rounded outlined className="p-button-sm" tooltip="Lihat Detail" onClick={() => onView(rowData)} />
                <Button icon="pi pi-pencil" rounded outlined severity="warning" className="p-button-sm" tooltip="Edit Logbook" onClick={() => onEdit(rowData)} disabled={!isActionable} />
                <Button icon="pi pi-trash" rounded outlined severity="danger" className="p-button-sm" tooltip="Hapus Logbook" onClick={() => onDelete(rowData)} disabled={!isActionable} />
            </div>
        );
    };    // --- Header Tabel dengan Filter ---
    const header = (
        <div className="flex flex-wrap align-items-center justify-content-between gap-2">
            <span className="text-xl font-bold">Logbook Saya</span>
            <div className="flex items-center gap-2">
                <Dropdown value={selectedAttendance} options={attendanceOptions} onChange={(e) => onFilterChange(e, 'attendance')} placeholder="Kehadiran" showClear className="w-full md:w-11rem" />
                <Dropdown value={selectedStatus} options={statusOptions} onChange={(e) => onFilterChange(e, 'status')} placeholder="Status" showClear className="w-full md:w-11rem" />
                <span className="p-input-icon-left">
                    <i className="pi pi-search" />
                    <InputText value={globalFilterValue} onChange={onGlobalFilterChange} placeholder="Cari..." className="w-16rem" />
                </span>
            </div>
        </div>
    );    return (
        <DataTable
            value={logbooks}
            paginator
            rows={10}
            rowsPerPageOptions={[5, 10, 25, 50]}
            dataKey="id"
            loading={loading}
            filters={filters}
            globalFilterFields={['date', 'status', 'attendance', 'activity']}
            selection={selectedLogbooks}
            onSelectionChange={(e) => onSelectionChange(e.value)}
            emptyMessage="Anda belum membuat logbook."
            header={header}
            className="border-round-lg"
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
            currentPageReportTemplate="Menampilkan {first} sampai {last} dari {totalRecords} logbook"
        >
            <Column selectionMode="multiple" headerStyle={{ width: '3rem' }} />
            <Column
                field="projects"
                header="Proyek"
                body={(rowData) => {
                    if (!rowData.projects || rowData.projects.length === 0) return '-';
                    return rowData.projects.map(p => p.name).join(', ');
                }}
            />
            <Column field="activity" header="Kegiatan" body={(rowData) => rowData.activity || '-'} />
            <Column field="date" header="Tanggal" body={(rowData) => formatDate(rowData.date)} sortable />
            <Column field="attendance" header="Kehadiran" body={attendanceBodyTemplate} align='center'/>
            <Column field="status" header="Status" body={statusBodyTemplate} />
            <Column header="Aksi" body={actionsBodyTemplate} style={{ minWidth: '12rem', textAlign: 'center' }} align='center'/>
        </DataTable>
    );
};

export default LogbookTable;
