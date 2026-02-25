"use client";

import { useRouter } from "next/navigation";
import React, { useContext, useRef, useState, useEffect } from "react";
import { Button } from "primereact/button";
import { Password } from "primereact/password";
import { LayoutContext } from "../../../../layout/context/layoutcontext";
import { InputText } from "primereact/inputtext";
import { classNames } from "primereact/utils";
import { Toast } from "primereact/toast";
import { useAuth } from "../../../../layout/context/AuthContext"; // Pastikan path ini sesuai

const RegisterPage = () => {
    // 1. Tambahkan state untuk 'name'
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [passwordError, setPasswordError] = useState("");

    const toastRef = useRef(null);
    const { layoutConfig } = useContext(LayoutContext);

    const { register, loading: authLoading, user } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (user) {
            const path = user.role === "admin" ? "/admin/dashboard" : "/users/dashboard";
            router.push(path);
        }
    }, [user, router]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validasi password minimal 8 karakter
        if (password.length < 8) {
            setPasswordError("Password minimal 8 karakter");
            return;
        } else {
            setPasswordError("");
        }

        try {
            // 3. Panggil fungsi register dengan tiga parameter
            await register(name, email, password);

            toastRef.current?.show({
                severity: "success",
                summary: "Berhasil",
                detail: "Pendaftaran berhasil! Anda akan diarahkan.",
                life: 3000
            });

            // Redirect akan ditangani oleh AuthContext setelah pendaftaran berhasil
        } catch (error) {
            toastRef.current?.show({
                severity: "error",
                summary: "Gagal Mendaftar",
                detail: error.message || "Terjadi kesalahan saat mendaftar. Silakan coba lagi.",
                life: 3000
            });
        }
    };

    const containerClassName = classNames("surface-ground flex align-items-center justify-content-center min-h-screen min-w-full overflow-hidden", { "p-input-filled": layoutConfig.inputStyle === "filled" });

    return (
        <div className={containerClassName}>
            <Toast ref={toastRef} />
            <div className="flex flex-column align-items-center justify-content-center">
                <img src={`/layout/images/logo-${layoutConfig.colorScheme === "light" ? "dark" : "white"}.svg`} alt="Sakai logo" className="mb-5 w-6rem flex-shrink-0" />
                <div
                    style={{
                        borderRadius: "56px",
                        padding: "0.3rem",
                        background: "linear-gradient(180deg, var(--primary-color) 10%, rgba(33, 150, 243, 0) 30%)"
                    }}
                >
                    <div className="w-full surface-card py-8 px-5 sm:px-8" style={{ borderRadius: "53px" }}>
                        <div className="text-center mb-5">
                            {/* <img src="/demo/images/login/avatar.png" alt="Image" height="50" className="mb-3" /> */}
                            <div className="text-900 text-3xl font-medium mb-3">Buat Akun Baru</div>
                            <span className="text-600 font-medium">Isi data diri Anda untuk memulai</span>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="p-fluid">
                                <div className="mb-5">
                                    <label htmlFor="name" className="block text-900 text-xl font-medium mb-2">
                                        Nama Lengkap
                                    </label>
                                    <InputText id="name" type="text" placeholder="Nama Lengkap Anda" className="w-full md:w-30rem" style={{ padding: "1rem" }} value={name} onChange={(e) => setName(e.target.value)} required />
                                </div>
                                <div className="mb-5">
                                    <label htmlFor="email1" className="block text-900 text-xl font-medium mb-2">
                                        Email
                                    </label>
                                    <InputText
                                        id="email1"
                                        type="email" // Ganti ke tipe email untuk validasi browser
                                        placeholder="Alamat Email"
                                        className="w-full md:w-30rem"
                                        style={{ padding: "1rem" }}
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="mb-5">
                                    <label htmlFor="password" className="block text-900 font-medium text-xl mb-2">
                                        Password
                                    </label>
                                    <Password inputId="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" toggleMask className="w-full" inputClassName="w-full p-3" required />
                                    {passwordError && (
                                        <small style={{ color: "red" }}>{passwordError}</small>
                                    )}
                                </div>
                                {/* 6. Ubah label tombol */}
                                <Button type="submit" label="Register" className="mb-3 w-full p-3 text-xl" loading={authLoading}></Button>

                                <div className="flex align-items-center justify-content-between mb-5 gap-5">
                                    <div className="flex align-items-center">
                                        <label htmlFor="rememberme1">Sudah Punya Akun?</label>
                                    </div>
                                    <a onClick={() => router.push("/auth/login")} className="font-medium no-underline ml-2 text-right cursor-pointer hover:underline" style={{ color: "var(--primary-color)" }}>
                                        Login
                                    </a>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RegisterPage;
