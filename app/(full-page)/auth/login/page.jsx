"use client";

import { useRouter } from "next/navigation";
import React, { useContext, useRef, useState, useEffect } from "react";
import { Checkbox } from "primereact/checkbox";
import { Button } from "primereact/button";
import { Password } from "primereact/password";
import { LayoutContext } from "../../../../layout/context/layoutcontext";
import { InputText } from "primereact/inputtext";
import { classNames } from "primereact/utils";
import { Toast } from "primereact/toast";
import { useAuth } from "../../../../layout/context/AuthContext"; // Pastikan path ini sesuai dengan struktur folder Anda

const LoginPage = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [checked, setChecked] = useState(false);
    const [loading, setLoading] = useState(false);

    const toastRef = useRef(null);
    const { layoutConfig } = useContext(LayoutContext);

    // 2. Gunakan context untuk mengakses fungsi login dan state
    const { login, loading: authLoading, user } = useAuth();
    const router = useRouter();

    // Jika pengguna sudah login, redirect mereka
    useEffect(() => {
        if (user) {
            // Arahkan ke dashboard yang sesuai jika pengguna sudah login
            const path = user.role === "admin" ? "/admin/dashboard" : "/users/dashboard";
            router.push(path);
        }
    }, [user, router]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            await login(email, password); // 3. Panggil fungsi login dari context

            // Redirect sudah ditangani di dalam fungsi login di AuthContext
            // Toast success bisa ditambahkan di sini jika perlu
            toastRef.current?.show({
                severity: "success",
                summary: "Berhasil",
                detail: "Anda berhasil masuk!"
            });
        } catch (error) {
            // Tangkap error dari fungsi login dan tampilkan
            toastRef.current?.show({
                severity: "error",
                summary: "Gagal",
                detail: error.message || "Email atau Password salah.",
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
                            <div className="text-900 text-3xl font-medium mb-3">Selamat Datang</div>
                            <span className="text-600 font-medium">Login untuk melanjutkan</span>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="p-fluid">
                                <div className="mb-5">
                                    <label htmlFor="email1" className="block text-900 text-xl font-medium mb-2">
                                        Email
                                    </label>
                                    <InputText id="email1" type="text" placeholder="Alamat Email" className="w-full md:w-30rem" style={{ padding: "1rem" }} value={email} onChange={(e) => setEmail(e.target.value)} />
                                </div>

                                <div className="mb-5">
                                    <label htmlFor="password" className="block text-900 font-medium text-xl mb-2">
                                        Password
                                    </label>
                                    <Password
                                        inputId="password"
                                        value={password}
                                        onChange={(e) => {
                                            setPassword(e.target.value);
                                            // setErrorMsg("");
                                        }}
                                        placeholder="Password"
                                        toggleMask
                                        className="w-full"
                                        inputClassName="w-full p-3 md:w-30rem"
                                    ></Password>
                                </div>

                                <Button type="submit" label="Login" className="mb-3 w-full p-3 text-xl" loading={loading}></Button>

                                <div className="flex align-items-center justify-content-between mb-5 gap-5">
                                    <div className="flex align-items-center">
                                        <label htmlFor="rememberme1">Tidak Punya Akun?</label>
                                    </div>
                                    <a onClick={() => router.push("/auth/register")} className="font-medium no-underline ml-2 text-right cursor-pointer hover:underline" style={{ color: "var(--primary-color)" }}>
                                        Register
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

export default LoginPage;
