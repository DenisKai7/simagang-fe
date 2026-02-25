"use client";

import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { Tag } from "primereact/tag";
import { useState, useEffect, useMemo } from "react";
import { FilterMatchMode } from "primereact/api";
import { ConfirmDialog } from "primereact/confirmdialog";
import { useAuth } from "../../../../../layout/context/AuthContext";
import { Dropdown } from "primereact/dropdown";
import { Avatar } from 'primereact/avatar';

const UserTable = ({
    users,
    loading,
    onEdit,
    onDelete,
    selectedUsers = [],
    onSelectionChange = () => {},
    onSearch = () => {},
    searchText = ""
}) => {
    const { user: currentUser } = useAuth();

    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
        role: { value: null, matchMode: FilterMatchMode.EQUALS }
    });
    const [globalFilterValue, setGlobalFilterValue] = useState(searchText);
    const [selectedRole, setSelectedRole] = useState(null);

    const filteredUsers = useMemo(() => {
        if (!currentUser) return users;
        return users.filter((user) => user.id !== currentUser.id);
    }, [users, currentUser]);

    // Opsi untuk dropdown filter role
    const roles = [
        { name: "Admin", value: "admin" },
        { name: "User", value: "user" }
    ];

    useEffect(() => {
        setGlobalFilterValue(searchText);
        setFilters((prevFilters) => ({
            ...prevFilters,
            global: { ...prevFilters.global, value: searchText },
        }));
    }, [searchText]);

    const onGlobalFilterChange = (value) => {
        const _filters = { ...filters };
        _filters['global'].value = value;
        setFilters(_filters);
        onSearch(value);
    };


    const onRoleChange = (e) => {
        const value = e.value;
        setSelectedRole(value);
        const _filters = { ...filters };
        _filters['role'].value = value;
        setFilters(_filters);
    };

    const handleSelectionChange = (e) => {
        onSelectionChange(e.value);
    };

   const avatarBodyTemplate = (rowData) => {

    const initial = rowData.name ? rowData.name.charAt(0).toUpperCase() : '?';

    return (
        <Avatar
            image={rowData.avatar_url}
            label={initial}
            shape="circle"
            size="large"
        />
    );
};

    const roleBodyTemplate = (rowData) => {
        const roleColors = { admin: "danger", user: "success" };
        return <Tag value={rowData.role} severity={roleColors[rowData.role] || "secondary"} className="text-sm" />;
    };

    const statusBodyTemplate = (rowData) => (
        <Tag value={rowData.status === "active" ? "Active" : "Inactive"} severity={rowData.status === "active" ? "success" : "danger"} className="text-sm" />
    );

    const createdAtBodyTemplate = (rowData) => {
        return new Date(rowData.created_at).toLocaleDateString("id-ID", { year: "numeric", month: "short", day: "numeric" });
    };

    const actionBodyTemplate = (rowData) => (
        <div className="flex gap-2">
            <Button icon="pi pi-pencil" rounded outlined className="p-button-sm" onClick={() => onEdit(rowData)} tooltip="Edit" />
            <Button icon="pi pi-trash" rounded outlined severity="danger" className="p-button-sm" onClick={() => onDelete(rowData)} tooltip="Delete" />
        </div>
    );

    const header = (
        <div className="flex flex-wrap align-items-center justify-content-between gap-2">
            <span className="text-xl font-bold">Manajemen Akun User</span>
            <div className="flex items-center gap-2">
                <Dropdown
                    value={selectedRole}
                    options={roles}
                    onChange={onRoleChange}
                    optionLabel="name"
                    placeholder="Role"
                    className="p-column-filter"
                    showClear
                />
                <span className="p-input-icon-left">
                    <i className="pi pi-search" />
                    <InputText
                        value={globalFilterValue}
                        className="w-16rem"
                        onChange={(e) => {
                            const value = e.target.value;
                            setGlobalFilterValue(value);
                            onGlobalFilterChange(value);
                        }}
                        placeholder="Cari..."
                    />
                </span>
            </div>
        </div>
    );

    return (
        <div>
            <ConfirmDialog />
            <DataTable
                value={filteredUsers}
                selection={selectedUsers}
                onSelectionChange={handleSelectionChange}
                dataKey="id"
                paginator
                rows={10}
                loading={loading}
                emptyMessage="No users found."
                filters={filters}
                globalFilterFields={["name", "email"]}
                className="border-round-lg"
                rowClassName={() => "hover:bg-gray-50 transition-colors cursor-pointer"}
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                currentPageReportTemplate="Showing {first} to {last} of {totalRecords} users"
                rowsPerPageOptions={[5, 10, 25]}
                header={header}
                selectionMode="multiple"
            >
                <Column selectionMode="multiple" headerStyle={{ width: "3rem" }} />
                <Column header="Foto" body={avatarBodyTemplate} style={{ width: "100px" }} />
                <Column field="name" header="Nama" style={{ width: "180px" }} />
                <Column field="email" header="Email" style={{ width: "220px" }} />
                <Column field="role" header="Role" body={roleBodyTemplate} style={{ width: "120px" }} />
                <Column field="status" header="Status" body={statusBodyTemplate} style={{ width: "100px" }} />
                <Column field="created_at" header="Dibuat" body={createdAtBodyTemplate} style={{ width: "100px" }} sortable />
                <Column header="Aksi" body={actionBodyTemplate} style={{ minWidth: "8rem" }} />
            </DataTable>
        </div>
    );
};

export default UserTable;
