"use client";

import React, { useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Tag } from 'primereact/tag';
import { FilterMatchMode } from 'primereact/api';
import { Dropdown } from 'primereact/dropdown';

const KtpTable = ({
    ktpData,
    loading,
    onDelete,
    selectedItems = [],
    onSelectionChange = () => {},
    onDetail = () => {}, // tambahkan prop onDetail
}) => {
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
        gender: { value: null, matchMode: FilterMatchMode.EQUALS },
        birth_place: { value: null, matchMode: FilterMatchMode.EQUALS }
    });
    const [globalFilterValue, setGlobalFilterValue] = useState('');

    const uniqueBirthPlaces = Array.from(new Set(ktpData.map(item => item.birth_place).filter(Boolean)));

    const genderOptions = [
        { label: 'Semua Jenis Kelamin', value: null },
        { label: 'Laki-laki', value: 'male' },
        { label: 'Perempuan', value: 'female' }
    ];
    const birthPlaceOptions = [
        { label: 'Semua Tempat Lahir', value: null },
        ...uniqueBirthPlaces.map(place => ({ label: place, value: place }))
    ];

    const onGlobalFilterChange = (e) => {
        const value = e.target.value;
        let _filters = { ...filters };
        _filters['global'].value = value;
        setFilters(_filters);
        setGlobalFilterValue(value);
    };

    const onFilterChange = (e, filterKey) => {
        const value = e.value;
        let _filters = { ...filters };
        _filters[filterKey].value = value;
        setFilters(_filters);
    };

    const filteredData = ktpData.filter(item => {
        let genderMatch = filters.gender.value ? item.gender === filters.gender.value : true;
        let birthPlaceMatch = filters.birth_place.value ? item.birth_place === filters.birth_place.value : true;
        return genderMatch && birthPlaceMatch;
    });

    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        return new Date(dateString).toLocaleDateString("id-ID", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    };

    const genderBodyTemplate = (rowData) => {
        const genderText = rowData.gender === 'male' ? 'Laki-laki' : 'Perempuan';
        const severity = rowData.gender === 'male' ? 'info' : 'success';
        return <Tag value={genderText} severity={severity} className="text-sm" />;
    };

    const actionBodyTemplate = (rowData) => (
        <div className="flex gap-2 justify-content-center">
            <Button
                icon="pi pi-eye"
                rounded
                outlined
                className="p-button-sm"
                onClick={() => onDetail(rowData)} // panggil prop onDetail
                tooltip="Lihat Detail"
            />
            <Button
                icon="pi pi-trash"
                rounded
                outlined
                severity="danger"
                className="p-button-sm"
                onClick={() => onDelete(rowData)}
                tooltip="Hapus KTP"
            />
        </div>
    );

    const header = (
        <div className="flex flex-wrap align-items-center justify-content-between gap-2">
            <span className="text-xl font-bold">Manajemen KTP Pengguna</span>
            <div className="flex gap-2 items-center">
                <Dropdown
                    value={filters.gender.value}
                    options={genderOptions}
                    onChange={(e) => onFilterChange(e, 'gender')}
                    placeholder="Jenis Kelamin"
                    showClear
                    className="w-10rem"
                />
                <Dropdown
                    value={filters.birth_place.value}
                    options={birthPlaceOptions}
                    onChange={(e) => onFilterChange(e, 'birth_place')}
                    placeholder="Tempat Lahir"
                    showClear
                    className="w-10rem"
                />
                <span className="p-input-icon-left">
                    <i className="pi pi-search" />
                    <InputText
                        value={globalFilterValue}
                        onChange={onGlobalFilterChange}
                        placeholder="Cari NIK atau Nama..."
                        className="w-16rem"
                    />
                </span>
            </div>
        </div>
    );

    return (
        <>
            <DataTable
                value={filteredData}
                selection={selectedItems}
                onSelectionChange={(e) => onSelectionChange(e.value)}
                dataKey="id"
                paginator
                rows={10}
                loading={loading}
                emptyMessage="Tidak ada data KTP ditemukan."
                filters={filters}
                globalFilterFields={['nik', 'name']}
                className="border-round-lg"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                currentPageReportTemplate="Menampilkan {first} sampai {last} dari {totalRecords} data"
                rowsPerPageOptions={[10, 25, 50]}
                header={header}
                selectionMode="multiple"
            >
                <Column selectionMode="multiple" headerStyle={{ width: '3rem' }} />
                <Column field="nik" header="NIK" />
                <Column field="name" header="Nama Lengkap" />
                <Column field="birth_place" header="Tempat Lahir" />
                <Column field="birth_date" header="Tanggal Lahir" body={(rowData) => formatDate(rowData.birth_date)} sortable />
                <Column field="gender" header="Jenis Kelamin" body={genderBodyTemplate} align='center' />
                <Column header="Aksi" body={actionBodyTemplate} style={{ minWidth: '8rem' }} align='center' />
            </DataTable>
        </>
    );
};

export default KtpTable;

