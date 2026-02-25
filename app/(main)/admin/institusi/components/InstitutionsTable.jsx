"use client";

import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { Tag } from "primereact/tag";
import { useState, useEffect, useMemo, useRef } from "react";
import { FilterMatchMode } from "primereact/api";
import { Dropdown } from "primereact/dropdown";

const InstitutionsTable = ({
    institutions,
    loading,
    onDetail,
    onDelete,
    selectedInstitutions = [],
    onSelectionChange = () => {},
    onSearch = () => {},
    searchText = ""
}) => {    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
        name: { value: null, matchMode: FilterMatchMode.EQUALS }
    });
    const [globalFilterValue, setGlobalFilterValue] = useState(searchText);
    const [selectedInstitution, setSelectedInstitution] = useState(null);
    const dataTableRef = useRef(null);

    const institutionOptions = useMemo(() => {
        if (!institutions) return [];
        const names = [...new Set(institutions.map(item => item.name).filter(Boolean))];
        return names.map(name => ({ label: name, value: name }));
    }, [institutions]);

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
    };    const onFilterChange = (e, filterKey) => {
        const value = e.value;
        let _filters = { ...filters };
        _filters[filterKey].value = value;
        setFilters(_filters);

        if (filterKey === 'name') {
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

    const typeBodyTemplate = (rowData) => {
        const typeColors = {
            "Universitas": "success",
            "Institut": "info",
            "Sekolah Tinggi": "warning",
            "Politeknik": "danger"
        };
        return <Tag value={rowData.type} severity={typeColors[rowData.type] || "secondary"} className="text-sm" />;
    };

    const actionBodyTemplate = (rowData) => (
        <div className="flex gap-2 justify-content-center">
            <Button
                icon="pi pi-eye"
                rounded
                outlined
                className="p-button-sm"
                onClick={() => onDetail(rowData)}
                tooltip="Lihat Detail"
            />
            <Button
                icon="pi pi-trash"
                rounded
                outlined
                severity="danger"
                className="p-button-sm"
                onClick={() => onDelete(rowData)}
                tooltip="Hapus"
            />
        </div>
    );    const institutionFilterOptions = [
        { label: "Semua Institusi", value: null },
        ...institutionOptions
    ];

    const header = (
        <div className="flex flex-wrap align-items-center justify-content-between gap-2">
            <span className="text-xl font-bold">Manajemen Institusi</span>
            <div className="flex gap-2 items-center">
                <Dropdown
                    value={selectedInstitution}
                    options={institutionFilterOptions}
                    onChange={(e) => onFilterChange(e, 'name')}
                    placeholder="Pilih Institusi"
                    className="w-12rem"
                    showClear
                />
                <span className="p-input-icon-left">
                    <i className="pi pi-search" />
                    <InputText
                        value={globalFilterValue}
                        onChange={onGlobalFilterChange}
                        placeholder="Cari Nama/Email"
                        className="w-16rem"
                    />
                </span>
            </div>
        </div>
    );    return (
        <div>
            <DataTable
                ref={dataTableRef}
                value={institutions}
                selection={selectedInstitutions}
                onSelectionChange={handleSelectionChange}
                dataKey="id"
                paginator
                rows={10}
                loading={loading}
                emptyMessage="Tidak ada data institusi."
                filters={filters}
                globalFilterFields={["name", "user_name", "email", "lecturer_name"]}
                className="border-round-lg"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                currentPageReportTemplate="Menampilkan {first} hingga {last} dari {totalRecords} institusi"
                rowsPerPageOptions={[5, 10, 25]}
                header={header}
                selectionMode="multiple"            >
                <Column selectionMode="multiple" headerStyle={{ width: "3rem" }} />
                <Column field="name" header="Institusi" />
                <Column field="user_name" header="Nama" />
                <Column field="student_id_number" header="NIM" style={{ width: "120px" }}/>
                <Column field="lecturer_name" header="Dosen Pembimbing" />
                <Column field="created_at" header="Tanggal Dibuat" body={(rowData) => formatDate(rowData.created_at)} style={{ width: "120px" }} sortable/>
                <Column header="Aksi" body={actionBodyTemplate} style={{ minWidth: "8rem"}} align="center" headerStyle={{ textAlign: 'center' }} />
            </DataTable>
        </div>
    );
};

export default InstitutionsTable;
