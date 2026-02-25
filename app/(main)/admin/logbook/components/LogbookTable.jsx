"use client";

import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { Tag } from "primereact/tag";
import { useState, useMemo } from "react"; // <<< 1. Tambahkan useMemo
import { FilterMatchMode } from "primereact/api";
import { Dropdown } from "primereact/dropdown"; // <<< 2. Impor Dropdown

const LogbookTable = ({
    logbooks,
    loading,
    onDetail,
    onValidate,
    selectedLogbooks = [],
    onSelectionChange = () => {},
}) => {
    // <<< 3. Perbarui state filters untuk menampung filter baru
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
        status: { value: null, matchMode: FilterMatchMode.EQUALS },
        institution_name: { value: null, matchMode: FilterMatchMode.EQUALS },
    });

    const [globalFilterValue, setGlobalFilterValue] = useState('');
    const [selectedStatus, setSelectedStatus] = useState(null);
    const [selectedInstitution, setSelectedInstitution] = useState(null);

    // --- Opsi untuk Dropdown Filter ---
    const statusOptions = [
        { label: "Pending", value: "pending" },
        { label: "Validated", value: "validated" },
        { label: "Rejected", value: "rejected" },
    ];

    // Ambil daftar universitas unik dari data logbooks
    const institutionOptions = useMemo(() => {
        if (!logbooks) return [];
        const institutions = [...new Set(logbooks.map(item => item.institution_name))];
        return institutions.map(institution => ({ label: institution, value: institution }));
    }, [logbooks]);

    // --- Handler untuk Perubahan Filter ---
    const onGlobalFilterChange = (e) => {
        const value = e.target.value;
        let _filters = { ...filters };
        _filters['global'].value = value;
        setFilters(_filters);
        setGlobalFilterValue(value);
    };

    const onFilterChange = (e, filterName) => {
        const value = e.value;
        let _filters = { ...filters };
        _filters[filterName].value = value;
        setFilters(_filters);

        // Update state untuk UI dropdown
        if (filterName === 'status') {
            setSelectedStatus(value);
        } else if (filterName === 'institution_name') {
            setSelectedInstitution(value);
        }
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
        // ... (fungsi ini tidak berubah)
        const statusColors = { pending: "warning", validated: "success", rejected: "danger" };
        const statusText = rowData.status ? rowData.status.charAt(0).toUpperCase() + rowData.status.slice(1) : "Pending";
        return <Tag value={statusText} severity={statusColors[rowData.status] || "info"} className="text-sm" />;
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

    const actionBodyTemplate = (rowData) => (
        // ... (fungsi ini tidak berubah)
        <div className="flex gap-2">
            <Button icon="pi pi-eye" rounded outlined className="p-button-sm" onClick={() => onDetail(rowData)} tooltip="Lihat Detail" />
            <Button icon="pi pi-check" rounded outlined severity="success" className="p-button-sm" onClick={() => onValidate(rowData)} tooltip="Validasi" disabled={['validated', 'rejected'].includes(rowData.status)} />
        </div>
    );

    // <<< 4. Perbarui Header untuk menyertakan Dropdown Filter
    const header = (
        <div className="flex flex-wrap align-items-center justify-content-between gap-2">
            <span className="text-xl font-bold">Managemen Logbook</span>
            <div className="flex items-center gap-2">
                <Dropdown
                    value={selectedStatus}
                    options={statusOptions}
                    onChange={(e) => onFilterChange(e, 'status')}
                    placeholder="Status"
                    className="p-column-filter"
                    showClear
                />
                <Dropdown
                    value={selectedInstitution}
                    options={institutionOptions}
                    onChange={(e) => onFilterChange(e, 'institution_name')}
                    placeholder="Institusi"
                    className="p-column-filter w-10rem"
                    showClear
                />
                <span className="p-input-icon-left">
                    <i className="pi pi-search" />
                    <InputText className="w-16rem" value={globalFilterValue} onChange={onGlobalFilterChange} placeholder="Cari..." />
                </span>
            </div>
        </div>
    );

    return (
        <DataTable
            value={logbooks}
            selection={selectedLogbooks}
            onSelectionChange={(e) => onSelectionChange(e.value)}
            dataKey="id"
            paginator
            rows={10}
            loading={loading}
            emptyMessage="Tidak ada logbook ditemukan."
            filters={filters}
            globalFilterFields={["user_name", "institution_name", "status"]}
            className="border-round-lg"
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
            currentPageReportTemplate="Menampilkan {first} sampai {last} dari {totalRecords} logbook"
            rowsPerPageOptions={[5, 10, 25]}
            header={header}
            selectionMode="multiple"
        >
            <Column selectionMode="multiple" headerStyle={{ width: "3rem" }} />
            <Column field="user_name" header="Nama" />
            <Column field="institution_name" header="Institusi" />
            <Column
                field="projects"
                header="Proyek"
                body={(rowData) => {
                if (!rowData.projects || rowData.projects.length === 0) return '-';
                return rowData.projects.map(p => p.name).join(', ');
                }}
            />
            <Column field="date" header="Tanggal" body={(rowData) => formatDate(rowData.date)} sortable />
            <Column field="attendance" header="Kehadiran" body={attendanceBodyTemplate} align="center" headerStyle={{ textAlign: 'center' }}/>
            <Column field="status" header="Status" body={statusBodyTemplate} align="center" headerStyle={{ textAlign: 'center' }}/>
            <Column header="Aksi" body={actionBodyTemplate} style={{ minWidth: "8rem" }} align="center" headerStyle={{ textAlign: 'center' }}/>
        </DataTable>
    );
};

export default LogbookTable;
