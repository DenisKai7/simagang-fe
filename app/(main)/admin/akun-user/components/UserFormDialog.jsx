"use client";

import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { Password } from "primereact/password";
import { Dropdown } from "primereact/dropdown";
import { Button } from "primereact/button";
import { classNames } from "primereact/utils";
import { useState, useEffect } from "react";
import { useAuth } from "../../../../../layout/context/AuthContext"; // Sesuaikan path jika perlu

const UserFormDialog = ({ visible, onHide, user, onSaveSuccess, showToast }) => {
    const { accessToken } = useAuth();

    const [form, setForm] = useState({});
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const roleOptions = [
        { label: "Admin", value: "admin" },
        { label: "User", value: "user" }
    ];

    useEffect(() => {
        const initialFormState = {
            name: "",
            email: "",
            password: "",
            role: "user",
        };

        if (user) {
            setForm({
                name: user.name || "",
                email: user.email || "",
                password: "", // Selalu kosongkan password saat edit
                role: user.role || "user",
            });
        } else {
            setForm(initialFormState);
        }
        setSubmitted(false);
    }, [user, visible]);

    const handleChange = (field, value) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const isFormValid = () => {
        if (!form.name.trim()) return false;
        if (!user) { // Validasi hanya untuk user baru
            if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) return false;
            if (!form.password || form.password.length < 8) return false;
        }
        return true;
    };

    const handleSubmit = async () => {        setSubmitted(true);
        if (!isFormValid()) {
            showToast("error", "Kesalahan Validasi", "Harap isi semua field yang wajib dengan benar.");
            return;
        }

        setLoading(true);
        try {
            const isEditing = !!user;
            let payload;

            if (isEditing) {
                // Untuk update, hanya kirim field yang diizinkan oleh updateUserSchema
                payload = {
                    name: form.name,
                    role: form.role,
                };
            } else {
                // Untuk create, kirim semua data yang relevan
                payload = {
                    name: form.name,
                    email: form.email,
                    password: form.password,
                    role: form.role,
                };
            }

            const url = isEditing ? `/api/admin/users/${user.id}` : "/api/admin/users";
            const method = isEditing ? "PATCH" : "POST";

            const res = await fetch(url, {
                method,
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.message || "Gagal menyimpan user");
            }

            showToast("success", "Berhasil", data.message || "User berhasil disimpan");
            onSaveSuccess();
            onHide();        } catch (error) {
            showToast("error", "Gagal", error.message);
        } finally {
            setLoading(false);
        }
    };    const dialogFooter = (
        <div className="flex justify-end gap-2">
            <Button label="Batal" icon="pi pi-times" onClick={onHide} className="p-button-text" disabled={loading} />
            <Button label={user ? "Perbarui" : "Simpan"} icon="pi pi-check" onClick={handleSubmit} loading={loading} />
        </div>
    );

    return (        <Dialog
            header={user ? "Edit User" : "Tambah User Baru"}
            visible={visible}
            style={{ width: "32rem" }}
            breakpoints={{ "960px": "75vw", "641px": "90vw" }}
            onHide={onHide}
            modal
            className="p-fluid"
            footer={dialogFooter}
        ><div className="field">
                <label htmlFor="name">Nama <span className="text-red-500">*</span></label>
                <InputText id="name" value={form.name || ''} onChange={(e) => handleChange("name", e.target.value)} className={classNames({ "p-invalid": submitted && !form.name.trim() })} />
            </div>

            <div className="field">
                <label htmlFor="email">Email <span className="text-red-500">*</span></label>
                <InputText id="email" type="email" value={form.email || ''} onChange={(e) => handleChange("email", e.target.value)} disabled={!!user} className={classNames({ "p-invalid": submitted && !user && (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) })} />
            </div>

            {!user && (
                <div className="field">                    <label htmlFor="password">Password <span className="text-red-500">*</span></label>
                    <Password id="password" value={form.password || ''} onChange={(e) => handleChange("password", e.target.value)} toggleMask feedback={false} className={classNames({ "p-invalid": submitted && (!form.password || form.password.length < 8) })} />
                    {submitted && form.password && form.password.length < 8 && <small className="p-error">Password harus minimal 8 karakter.</small>}
                </div>
            )}

            <div className="field">
                <label htmlFor="role">Role <span className="text-red-500">*</span></label>
                <Dropdown id="role" value={form.role} options={roleOptions} onChange={(e) => handleChange("role", e.value)} />
            </div>
        </Dialog>
    );
};

export default UserFormDialog;
