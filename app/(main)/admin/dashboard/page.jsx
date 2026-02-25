// app/(main)/admin/dashboard/page.jsx
"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { Skeleton } from "primereact/skeleton";
import { Toast } from "primereact/toast";
import { useAuth } from "../../../../layout/context/AuthContext";

import InfoCard from "./components/InfoCard";
import SchedulesCard from "./components/schedulesCard";

const initialDashboardData = {
    total_users: 0,
    pendaftaran: { pending: 0, approved: 0, rejected: 0 },
    status_magang: { sedang_berjalan: 0, lulus: 0, tidak_lulus: 0 },
    logbook: { pending: 0, approved: 0, rejected: 0 },
    total_institutions: 0,
    total_sertifikat_diterbitkan: 0,
    recent_pendaftaran: []
};

const AdminDashboard = () => {
    const toast = useRef(null);
    const [pageLoading, setPageLoading] = useState(true);
    const { accessToken } = useAuth();

    const [dashboardData, setDashboardData] = useState(initialDashboardData);

    const showToast = useCallback((severity, summary, detail) => {
        toast.current?.show({ severity, summary, detail, life: 3000 });
    }, []);

    const fetchDashboardData = useCallback(async () => {
        if (!accessToken) return;
        setPageLoading(true);

        try {
            const res = await fetch("/api/admin/dashboards", {
                headers: { Authorization: `Bearer ${accessToken}` }
            });
            const body = await res.json();

            if (!res.ok) {
                throw new Error(body.message || "Gagal mengambil data dashboard");
            }

            setDashboardData(body.data || initialDashboardData);
        } catch (err) {
            showToast("error", "Error", err.message);
        } finally {
            setPageLoading(false);
        }
    }, [accessToken, showToast]);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    return (
        <div className="card shadow-2">
            <Toast ref={toast} />
            <h2 className="font-semibold">Admin Dashboard</h2>

            {pageLoading ? (
                <Skeleton height="8rem" className="mb-2"></Skeleton>
            ) : (
                <>
                    <InfoCard data={dashboardData} />
                    <SchedulesCard data={dashboardData} />
                </>
            )}
        </div>
    );
};

export default AdminDashboard;
