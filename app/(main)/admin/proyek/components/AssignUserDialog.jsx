"use client";

import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { MultiSelect } from "primereact/multiselect";
import { useState, useEffect } from "react";
import { useAuth } from "../../../../../layout/context/AuthContext";

const AssignUserDialog = ({ visible, onHide, project, onSaveSuccess, showToast, allUsers = [] }) => {
    const { accessToken } = useAuth();
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (visible) {
            if (project && project.assigned_users) {
                setSelectedUsers(project.assigned_users.map((u) => u.id));
            } else {
                setSelectedUsers([]);
            }
        }
    }, [project, visible]);

    const handleSaveAssignments = async () => {
        if (!project) return;
        setLoading(true);

        try {
            const res = await fetch(`/api/admin/projects/${project.id}`, {
                method: "PATCH",
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ assigned_users: selectedUsers })
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Gagal menyimpan penugasan");

            showToast("success", "Berhasil", "Penugasan proyek berhasil diperbarui");
            onSaveSuccess();
            onHide();
        } catch (error) {
            showToast("error", "Gagal", error.message);
        } finally {
            setLoading(false);
        }
    };

    const dialogFooter = (
        <div className="flex justify-end gap-2">
            <Button label="Batal" icon="pi pi-times" onClick={onHide} className="p-button-text" disabled={loading} />
            <Button label="Simpan Penugasan" icon="pi pi-check" onClick={handleSaveAssignments} loading={loading} />
        </div>
    );

    return (
        <Dialog header={`Penugasan user untuk: ${project?.name || ""}`} visible={visible} style={{ width: "30rem" }} onHide={onHide} modal footer={dialogFooter}>
            <div className="field p-fluid">
                <label htmlFor="assigned_users">User</label>
                <MultiSelect id="assigned_users" value={selectedUsers} options={allUsers} onChange={(e) => setSelectedUsers(e.value)} optionLabel="name" optionValue="id" placeholder="Pilih Pengguna" filter className="w-full" />                <small className="p-text-secondary mt-1">
                    *Hanya menampilkan user dengan pendaftaran diterima dan status magang dalam magang
                </small>
            </div>
        </Dialog>
    );
};

export default AssignUserDialog;
