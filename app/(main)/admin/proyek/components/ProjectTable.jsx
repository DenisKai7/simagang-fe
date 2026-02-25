"use client";

import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { Tag } from "primereact/tag";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import { useState } from "react";
import { FilterMatchMode } from "primereact/api";

const ProjectTable = ({ projects, loading, onAssign, onEdit, onDelete, selectedProjects = [], onSelectionChange = () => {} }) => {
    const [globalFilter, setGlobalFilter] = useState(null);
    const [selectedStatus, setSelectedStatus] = useState(null);

    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
        status: { value: null, matchMode: FilterMatchMode.EQUALS }
    });
    const [globalFilterValue, setGlobalFilterValue] = useState("");

    // Opsi untuk dropdown filter status
    const statusOptions = [
        { name: "Ongoing", value: "ongoing" },
        { name: "Completed", value: "completed" },
        { name: "Archived", value: "archived" }
    ];

    const onGlobalFilterChange = (e) => {
        const value = e.target.value;
        let _filters = { ...filters };
        _filters["global"].value = value;

        setFilters(_filters);
        setGlobalFilterValue(value);
    };

    const onStatusChange = (e) => {
        const value = e.value;
        setSelectedStatus(value);
        const _filters = { ...filters };
        _filters['status'].value = value;
        setFilters(_filters);
    };

    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        return new Date(dateString).toLocaleDateString("id-ID", {
            year: "numeric",
            month: "short",
            day: "numeric"
        });
    };

    const statusBodyTemplate = (rowData) => {
        const statusColors = {
            ongoing: "info",
            completed: "success",
            archived: "warning"
        };

        return <Tag value={rowData.status} severity={statusColors[rowData.status] || "secondary"} className="capitalize" />;
    };

    const descriptionBodyTemplate = (rowData) => {
        if (!rowData.description) {
            return <span className="text-gray-500">Tidak ada deskripsi</span>;
        }
        // Batasi deskripsi maksimal 100 karakter
        const description = rowData.description.length > 100
            ? rowData.description.substring(0, 100) + "..."
            : rowData.description;
        return <span title={rowData.description}>{description}</span>;
    };

  const assignedUsersBodyTemplate = (rowData) => {
    if (!rowData.assigned_users || rowData.assigned_users.length === 0) {
        return <span className="text-gray-500">Belum ditugaskan</span>;
    }
    return (
        <div className="flex flex-column align-items-start gap-1">
            {rowData.assigned_users.map((user) => (
                <div key={user.id} className="flex align-items-center gap-2">
                    <i className="pi pi-circle text-xs text-500"></i>
                    <span className="text-sm">{user.name}</span>
                </div>
            ))}
        </div>
    );
};

    const actionBodyTemplate = (rowData) => (
        <div className="flex gap-2">
            <Button icon="pi pi-pencil" rounded outlined className="p-button-sm" onClick={() => onEdit(rowData)} tooltip="Edit" />
            <Button icon="pi pi-users" rounded outlined severity="success" className="p-button-sm" onClick={() => onAssign(rowData)} tooltip="Assign Users" />
            <Button icon="pi pi-trash" rounded outlined severity="danger" className="p-button-sm" onClick={() => onDelete(rowData)} tooltip="Delete" />
        </div>
    );

    const header = (
        <div className="flex flex-wrap align-items-center justify-content-between gap-2">
            <span className="text-xl font-bold">Daftar Proyek</span>
            <div className="flex items-center gap-2">
                <Dropdown
                    value={selectedStatus}
                    options={statusOptions}
                    onChange={onStatusChange}
                    optionLabel="name"
                    placeholder="Status"
                    className="p-column-filter"
                    showClear
                />
                <span className="p-input-icon-left">
                    <i className="pi pi-search" />
                    <InputText
                        value={globalFilterValue}
                        onChange={onGlobalFilterChange}
                        placeholder="Cari proyek..."
                        className="w-16rem"
                    />
                </span>
            </div>
        </div>
    );

    return (
        <DataTable
            value={projects}
            selection={selectedProjects}
            onSelectionChange={(e) => onSelectionChange(e.value)}
            dataKey="id"
            paginator
            rows={10}
            loading={loading}
            filters={filters}
            emptyMessage="Tidak ada proyek ditemukan."
            globalFilterFields={["name", "description", "status"]}
            globalFilter={globalFilter}
            header={header}
            rowClassName={() => "hover:bg-gray-50 transition-colors cursor-pointer"}
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
            currentPageReportTemplate="Menampilkan {first} sampai {last} dari {totalRecords} proyek"
            rowsPerPageOptions={[5, 10, 25]}
            className="border-round-lg"
        >
            <Column selectionMode="multiple" headerStyle={{ width: "3rem" }} />
            <Column field="name" header="Nama" style={{ minWidth: "14rem" }} />
            <Column field="description" header="Deskripsi" body={descriptionBodyTemplate} style={{ minWidth: "16rem" }} />
            <Column field="status" header="Status" body={statusBodyTemplate} style={{ minWidth: "8rem" }} />
            <Column header="Ditugaskan Ke" body={assignedUsersBodyTemplate} style={{ minWidth: "12rem" }} />
            <Column field="start_date" header="Tanggal Mulai" body={(rowData) => formatDate(rowData.start_date)} sortable style={{ minWidth: "10rem" }} />
            <Column field="end_date" header="Tanggal Berakhir" body={(rowData) => formatDate(rowData.end_date)} sortable style={{ minWidth: "10rem" }} />
            <Column header="Actions" body={actionBodyTemplate} style={{ minWidth: "8rem" }} align="center" />
        </DataTable>
    );
};

export default ProjectTable;
