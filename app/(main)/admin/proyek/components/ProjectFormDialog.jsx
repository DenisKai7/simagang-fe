"use client";

import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { Dropdown } from "primereact/dropdown";
import { Calendar } from "primereact/calendar";
import { Button } from "primereact/button";
import { classNames } from "primereact/utils";
import { useState, useEffect } from "react";
import { useAuth } from "../../../../../layout/context/AuthContext"; // Sesuaikan path

const ProjectFormDialog = ({ visible, onHide, project, onSaveSuccess, showToast }) => {
    const { accessToken } = useAuth();
    const [allUsers, setAllUsers] = useState([]);

    const [form, setForm] = useState({});
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const statusOptions = [
        { label: "Ongoing", value: "ongoing" },
        { label: "Completed", value: "completed" },
        { label: "Archived", value: "archived" }
    ];

    useEffect(() => {
        const initialFormState = {
            name: "",
            description: "",
            status: "ongoing",
            start_date: null,
            end_date: null
        };

        if (project) {
            setForm({
                name: project.name || "",
                description: project.description || "",
                status: project.status || "ongoing",
                // Pastikan tanggal dikonversi menjadi objek Date untuk komponen Calendar
                start_date: project.start_date ? new Date(project.start_date) : null,
                end_date: project.end_date ? new Date(project.end_date) : null
            });
        } else {
            setForm(initialFormState);
        }
        setSubmitted(false);
    }, [project, visible]);

    const handleChange = (field, value) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const isFormValid = () => {
        return form.name && form.name.trim();
    };

    const handleSubmit = async () => {
        setSubmitted(true);
        if (!isFormValid()) {
            showToast("error", "Kesalahan Validasi", "Nama proyek wajib diisi.");
            return;
        }

        setLoading(true);
        try {
            const isEditing = !!project;
            const url = isEditing ? `/api/admin/projects/${project.id}` : "/api/admin/projects";
            const method = isEditing ? "PATCH" : "POST";

            const res = await fetch(url, {
                method,
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(form)
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.message || "Gagal menyimpan proyek");
            }

            showToast("success", "Berhasil", data.message || "Proyek berhasil disimpan");
            onSaveSuccess();
            onHide();
        } catch (error) {
            showToast("error", "Kesalahan", error.message);
        } finally {
            setLoading(false);
        }
    };

    const dialogFooter = (
        <div className="flex gap-2">
            <Button label="Batal" icon="pi pi-times" onClick={onHide} className="p-button-text" disabled={loading} />
            <Button label={project ? "Perbarui" : "Simpan"} icon="pi pi-check" onClick={handleSubmit} loading={loading} />
        </div>
    );

    return (
        <Dialog
            header={project ? "Edit Proyek" : "Tambah Proyek Baru"}
            visible={visible}
            style={{ width: "40rem" }}
            onHide={onHide}
            modal
            className="p-fluid"
            footer={dialogFooter}
        >
            <div className="field">
                <label htmlFor="name">
                    Nama Proyek <span className="text-red-500">*</span>
                </label>
                <InputText
                    id="name"
                    value={form.name || ""}
                    onChange={(e) => handleChange("name", e.target.value)}
                    className={classNames({ "p-invalid": submitted && !form.name })}
                    placeholder="Masukkan nama proyek"
                />
            </div>

            <div className="field">
                <label htmlFor="description">Deskripsi</label>
                <InputTextarea
                    id="description"
                    value={form.description || ""}
                    onChange={(e) => handleChange("description", e.target.value)}
                    rows={3}
                    placeholder="Masukkan deskripsi proyek"
                />
            </div>

            <div className="formgrid grid">
                <div className="field col">
                    <label htmlFor="status">Status</label>
                    <Dropdown
                        id="status"
                        value={form.status}
                        options={statusOptions}
                        onChange={(e) => handleChange("status", e.value)}
                        placeholder="Pilih status"
                    />
                </div>
                <div className="field col">
                    <label htmlFor="start_date">Tanggal Mulai</label>
                    <Calendar
                        id="start_date"
                        value={form.start_date}
                        onChange={(e) => handleChange("start_date", e.value)}
                        dateFormat="dd/mm/yy"
                        placeholder="dd/mm/yyyy"
                        showIcon
                    />
                </div>
                <div className="field col">
                    <label htmlFor="end_date">Tanggal Berakhir</label>
                    <Calendar
                        id="end_date"
                        value={form.end_date}
                        onChange={(e) => handleChange("end_date", e.value)}
                        dateFormat="dd/mm/yy"
                        placeholder="dd/mm/yyyy"
                        showIcon
                    />
                </div>
            </div>
        </Dialog>
    );
};

export default ProjectFormDialog;
