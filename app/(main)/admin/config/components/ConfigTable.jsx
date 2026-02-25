"use client";

import React, { useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { InputText } from 'primereact/inputtext';
import { FilterMatchMode } from 'primereact/api';
import { Dropdown } from 'primereact/dropdown';
import { useAuth } from '../../../../../layout/context/AuthContext';
import { ConfirmSetActiveDialog } from './ConfirmDialogs';

const ConfigTable = ({ configs, selectedConfigs, onSelectionChange, loading, onEdit, onDelete, onViewDetail, onSetActiveSuccess, showToast }) => {
    const { accessToken } = useAuth();
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
        is_active: { value: null, matchMode: FilterMatchMode.EQUALS }
    });
    const [globalFilterValue, setGlobalFilterValue] = useState('');
    const [selectedStatus, setSelectedStatus] = useState(null);
    const [isSetActiveDialogOpen, setIsSetActiveDialogOpen] = useState(false);
    const [selectedConfigForActive, setSelectedConfigForActive] = useState(null);    const statusOptions = [
        { label: 'Semua Status', value: null },
        { label: 'Aktif', value: 1 },
        { label: 'Tidak Aktif', value: 0 }
    ];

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
        if (filterName === 'is_active') setSelectedStatus(value);
    };    const handleSetActive = (config) => {
        setSelectedConfigForActive(config);
        setIsSetActiveDialogOpen(true);
    };

    const actionBodyTemplate = (rowData) => (
        <div className="flex gap-2 justify-content-center">
            <Button icon="pi pi-eye" rounded outlined tooltip="Lihat Detail" onClick={() => onViewDetail(rowData)} />
            <Button icon="pi pi-pencil" rounded outlined tooltip="Edit" onClick={() => onEdit(rowData)} />
            <Button
                icon="pi pi-check-circle"
                rounded
                outlined
                severity="success"
                tooltip="Jadikan Aktif"
                onClick={() => handleSetActive(rowData)}
                disabled={rowData.is_active}
            />
            <Button icon="pi pi-trash" rounded outlined severity="danger" tooltip="Hapus" onClick={() => onDelete(rowData)} />
        </div>
    );    const statusBodyTemplate = (rowData) => (
        <Tag
            value={rowData.is_active ? "Aktif" : "Tidak Aktif"}
            severity={rowData.is_active ? "success" : "warning"}
        />
    );

    const header = (
        <div className="flex flex-wrap align-items-center justify-content-between gap-2">
                <span className="text-xl font-bold">Manajemen Config Sertifikat</span>
                <div className="flex flex-wrap gap-2 align-items-center">
                    <Dropdown
                        value={selectedStatus}
                        options={statusOptions}
                        onChange={(e) => onFilterChange(e, 'is_active')}
                        placeholder="Status"
                        showClear
                        style={{ minWidth: '12rem' }}
                    />
                    <span className="p-input-icon-left">
                        <i className="pi pi-search" />
                        <InputText
                        className="w-16rem"
                            value={globalFilterValue}
                            onChange={onGlobalFilterChange}
                            placeholder="Cari..."
                        />
                    </span>
                </div>
        </div>
    );    return (
        <>
            <DataTable
                value={configs}
                loading={loading}
                selection={selectedConfigs}
                onSelectionChange={(e) => onSelectionChange(e.value)}
                dataKey="id"
                paginator
                rows={10}
                emptyMessage="Config tidak ditemukan."
                filters={filters}
                globalFilterFields={['config_name', 'company_name', 'certificate_prefix']}
                header={header}
                stripedRows
            >
                <Column selectionMode="multiple" headerStyle={{ width: '3rem' }} />
                <Column field="config_name" header="Nama Config" />
                <Column field="company_name" header="Nama Perusahaan" />
                <Column field="leader_name" header="Nama Pimpinan" />
                <Column field="certificate_prefix" header="Prefix" />
                <Column field="is_active" header="Status" body={statusBodyTemplate} align="center" headerStyle={{ textAlign: 'center' }}/>
                <Column header="Aksi" body={actionBodyTemplate} align='center' style={{ width: '12rem' }}/>
            </DataTable>

            <ConfirmSetActiveDialog
                visible={isSetActiveDialogOpen}
                onHide={() => setIsSetActiveDialogOpen(false)}
                config={selectedConfigForActive}
                onSetActiveSuccess={() => {
                    onSetActiveSuccess();
                    setIsSetActiveDialogOpen(false);
                }}
                showToast={showToast}
            />
        </>
    );
};

export default ConfigTable;
