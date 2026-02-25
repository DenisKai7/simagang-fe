/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useContext, useState, useEffect } from "react";
import { LayoutContext } from "./context/layoutcontext";
import { MenuProvider } from "./context/menucontext";
import { Button } from "primereact/button";
import { usePathname, useRouter } from "next/navigation";
import { Dialog } from "primereact/dialog";
import { useAuth } from "./context/AuthContext";
import { classNames } from "primereact/utils";

const AppMenu = () => {
    const { layoutConfig } = useContext(LayoutContext);
    const pathname = usePathname();
    const router = useRouter();
    const [visible, setVisible] = useState(false);

    const { user, logout } = useAuth();
    const userRole = user?.role;

    const [menuGroups, setMenuGroups] = useState([]);

    useEffect(() => {
        if (userRole === "admin") {
            setMenuGroups([
                {
                    label: "OVERVIEW",
                    items: [
                        { label: "Dashboard", icon: "pi pi-fw pi-home", to: "/admin/dashboard" }
                    ]
                },
                {
                    label: "USER",
                    items: [
                        { label: "Akun User", icon: "pi pi-fw pi-users", to: "/admin/akun-user" },
                        { label: "Institusi", icon: "pi pi-fw pi-building", to: "/admin/institusi" },
                        { label: "KTP", icon: "pi pi-fw pi-id-card", to: "/admin/ktp" }
                    ]
                },
                {
                    label: "MANAGEMENT",
                    items: [
                        { label: "Pendaftaran", icon: "pi pi-fw pi-file-edit", to: "/admin/pendaftaran" },
                        { label: "Logbook", icon: "pi pi-fw pi-book", to: "/admin/logbook" },
                        { label: "Proyek", icon: "pi pi-fw pi-hammer", to: "/admin/proyek" },
                    ]
                },
                {
                    label: "Certificate",
                    items: [
                        { label: "Cetak Sertifikat", icon: "pi pi-fw pi-graduation-cap", to: "/admin/cetak-sertifikat" },
                        { label: "Config", icon: "pi pi-fw pi-wrench", to: "/admin/config" },
                    ]
                },
                {
                    label: "PROFILE",
                    items: [
                        { label: "Profil Saya", icon: "pi pi-fw pi-user", to: "/admin/profil" }
                    ]
                }
            ]);
        } else if (userRole === "user") {
            setMenuGroups([
                {
                    label: "OVERVIEW",
                    items: [
                        { label: "Dashboard", icon: "pi pi-fw pi-home", to: "/users/dashboard" }
                    ]
                },
                {
                    label: "AKTIVITY",
                    items: [
                        { label: "Pendaftaran", icon: "pi pi-fw pi-file-edit", to: "/users/pendaftaran" },
                        { label: "Logbook", icon: "pi pi-fw pi-book", to: "/users/logbook" },
                        { label: "Sertifikat", icon: "pi pi-fw pi-graduation-cap", to: "/users/sertifikat" }
                    ]
                },
                {
                    label: "PROFILE",
                    items: [
                        { label: "Profil Saya", icon: "pi pi-fw pi-user", to: "/users/profil" }
                    ]
                }
            ]);
        } else {
            setMenuGroups([]);
        }
    }, [userRole]);

    const handleNavigation = (e, to) => {
        e.preventDefault();
        router.push(to);
    };

    const handleLogout = async () => {
        try {
            await logout();
            router.push("/auth/login");
        } catch (error) {
            console.error("Logout error:", error);
            router.push("/auth/login");
        }
    };

    return (
        <MenuProvider className="card shadow-2">
            <div className="layout-menu">
                {menuGroups.map((group, groupIndex) => (
                    <div key={`group-${groupIndex}`} className="menu-group mb-4">
                        <div className="menu-group-header px-2 mb-2">
                            <span className="text-xs font-semibold text-color-secondary uppercase tracking-wider opacity-60">{group.label}</span>
                        </div>
                        <ul className="menu-group-items" style={{ listStyle: "none", margin: 0, padding: 0 }}>
                            {group.items.map((item, itemIndex) => (
                                <li key={`${groupIndex}-${itemIndex}`} className="mb-1">
                                    <a
                                        href={item.to}
                                        onClick={(e) => handleNavigation(e, item.to)}
                                        className={classNames("flex align-items-center py-3 px-3 cursor-pointer rounded-lg transition-all duration-200 text-color-secondary hover:bg-primary-50 hover:text-primary group", {
                                            "bg-primary-50 text-primary shadow-sm": pathname === item.to
                                        })}
                                        style={{ textDecoration: "none" }}
                                    >
                                        {item.icon && (
                                            <i
                                                className={classNames("mr-3 text-lg transition-colors duration-200", item.icon, {
                                                    "text-primary": pathname === item.to,
                                                    "group-hover:text-primary": pathname !== item.to
                                                })}
                                            ></i>
                                        )}
                                        <span className="font-medium text-sm">{item.label}</span>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}

                {userRole && (
                    <div className="mt-auto pt-4 border-top-1 surface-border">
                        <div className="px-2">
                            <Button
                                icon="pi pi-sign-out"
                                label="Logout"
                                className="w-full p-button-outlined p-button-danger"
                                onClick={handleLogout}
                            />
                        </div>
                    </div>
                )}
            </div>

            <Dialog
                header="Schedule Delivery"
                visible={visible}
                onHide={() => {
                    if (!visible) return;
                    setVisible(false);
                }}
                style={{ width: "50vw" }}
            >
                {/* ... Konten Dialog ... */}
            </Dialog>

            <Button className={`${pathname !== "/analytics" ? "hidden" : ""} w-full mt-5`} label="Create Schedule" onClick={() => setVisible(true)} />
        </MenuProvider>
    );
};

export default AppMenu;
