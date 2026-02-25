import React, { useMemo, useState } from "react";
import { Calendar } from "primereact/calendar";
import { motion } from "framer-motion";
import { classNames } from "primereact/utils";
import { Card } from "primereact/card";

const Schedules = ({ data }) => {
    const [selectedDate, setSelectedDate] = useState(new Date());

    const allScheduledEvents = useMemo(() => {
        // Jika data atau all_logbooks tidak ada, kembalikan array kosong
        if (!data || !data.all_logbooks) {
            return [];
        }

        const events = data.all_logbooks.map((log) => ({
            date: new Date(log.date),
            type: "logbook",
            title: log.activity,
            deskripsi: log.description,
            kehadiran: log.attendance,
            itemName: log.full_name,
            status: log.status,
            id: log.id
        }));

        // Urutkan event berdasarkan tanggal
        events.sort((a, b) => a.date.getTime() - b.date.getTime());
        return events;
    }, [data]); // Bergantung pada 'data' prop

    const getStatusStyle = (status) => {
        switch (status?.toLowerCase()) {
            case "pending":
                return "text-yellow-600";
            case "validated":
                return "text-green-600";
            case "rejected":
                return "text-red-600";
            default:
                return "text-gray-600";
        }
    };

    const dateTemplate = (date) => {
        const eventsOnThisDay = allScheduledEvents.filter((event) => event.date.getDate() === date.day && event.date.getMonth() === date.month && event.date.getFullYear() === date.year);

        const hasEvent = eventsOnThisDay.length > 0;
        const isSelected = selectedDate.getDate() === date.day && selectedDate.getMonth() === date.month && selectedDate.getFullYear() === date.year;

        return (
            <div
                className={classNames("relative w-2.5rem h-2.5rem flex align-items-center justify-content-center", {
                    "bg-green-500 text-white": hasEvent && !isSelected,
                    "bg-green-300 text-white": hasEvent && isSelected, // Ketika dipilih
                    "text-surface-900": !hasEvent && !date.today && !isSelected,
                    "bg-primary text-white": date.today && !hasEvent && !isSelected,
                    "bg-blue-300 text-white": isSelected && !hasEvent, // Selected tanpa event
                    "bg-green-700 text-white": isSelected && hasEvent, // Selected dengan event
                    "font-bold": hasEvent || date.today || isSelected,

                    "hover:scale-110": !isSelected, // Zoom sedikit saat hover
                    "hover:bg-green-400": hasEvent && !isSelected, // Hover untuk event
                    "hover:bg-blue-300": !hasEvent && !isSelected && !date.today, // Hover biasa
                    "hover:bg-primary-400": date.today && !hasEvent && !isSelected // Hover untuk today
                })}
                style={{
                    width: "100px",
                    height: "100px",
                    borderRadius: "50%",
                    cursor: "pointer",

                    padding: "0.25rem",
                    transition: "all 0.2s ease-in-out",
                    transform: isSelected ? "scale(1.1)" : "scale(1)"
                }}
                onClick={() => setSelectedDate(new Date(date.year, date.month, date.day))}
                onMouseOver={(e) => {
                    e.currentTarget.style.transform = "scale(1.1)";
                }}
                onMouseOut={(e) => {
                    if (!isSelected) {
                        e.currentTarget.style.transform = "scale(1)";
                    }
                }}
            >
                {date.day}
            </div>
        );
    };

    // Filter event untuk tanggal yang dipilih
    const eventsForSelectedDate = allScheduledEvents.filter((event) => event.date.getDate() === selectedDate.getDate() && event.date.getMonth() === selectedDate.getMonth() && event.date.getFullYear() === selectedDate.getFullYear());

    const eventsToday = useMemo(() => {
        const today = new Date();
        return allScheduledEvents.filter((event) => event.date.getDate() === today.getDate() && event.date.getMonth() === today.getMonth() && event.date.getFullYear() === today.getFullYear());
    }, [allScheduledEvents]);

    const formatDate = (date) => {
        return date.toLocaleDateString("id-ID", {
            // Menggunakan format Indonesia
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        });
    };

    return (
        <div className="grid mt-4">
            <div className="col-12 md:col-8">
                <div className="card overflow-hidden">
                    <h5 className="font-bold mb-4">Kalender Logbook</h5>
                    <div className="w-full overflow-auto">
                        <Calendar inline value={selectedDate} readOnlyInput style={{ width: "100%", minWidth: "300px" }} dateTemplate={dateTemplate} onChange={(e) => setSelectedDate(e.value)} />
                    </div>
                </div>
            </div>

            <div className="col-12 md:col-4">
                <div className="card">
                    <h5 className="font-bold mb-4">Logbook Hari Ini</h5>
                    <div className="grid" style={{ maxHeight: "400px", overflowY: "auto" }}>
                        {eventsToday.slice(0, 4).map((event, index) => {
                            let borderColor = "border-gray-400";
                            if (event.status?.toLowerCase() === "pending") borderColor = "border-yellow-500";
                            else if (event.status?.toLowerCase() === "validated") borderColor = "border-green-500";
                            else if (event.status?.toLowerCase() === "rejected") borderColor = "border-red-500";
                            return (
                                <div key={`upcoming-${event.type}-${event.id}`} className="col-12">
                                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: index * 0.1 }}>
                                        <Card className={`p-1 border-left-3 ${borderColor}`}>
                                            <div className="flex justify-content-between align-items-start mb-2">
                                                <h6 className="my-0 text-base">{event.itemName}</h6>
                                                <i className="pi pi-book text-xl text-green-500" />
                                            </div>
                                            <p className="text-xs text-color-secondary mt-1 mb-2 line-clamp-2">{event.deskripsi}</p>
                                            <div className="text-sm mt-2">
                                                <div className="flex align-items-center mb-2">
                                                    <i className="pi pi-info-circle mr-2 text-color-secondary"></i>
                                                    <span className="font-medium">Status:</span>
                                                    <span className={classNames("ml-1", getStatusStyle(event.status))}>{event.status}</span>
                                                </div>
                                            </div>
                                            <div className="text-sm mt-2">
                                                <div className="flex align-items-center mb-2">
                                                    <i className="pi pi-map-marker mr-2 text-color-secondary"></i>
                                                    <span className="font-medium">Kehadiran:</span>
                                                    <span className={classNames("ml-1", getStatusStyle(event.kehadiran))}>{event.kehadiran}</span>
                                                </div>
                                            </div>
                                            <div className="text-sm mt-2">
                                                <div className="flex align-items-center mb-2">
                                                    <i className="pi pi-bolt mr-2 text-color-secondary"></i>
                                                    <span className="font-medium">Kegiatan:</span>
                                                    <span className={classNames("ml-1", getStatusStyle(event.title))}>{event.title}</span>
                                                </div>
                                            </div>
                                        </Card>
                                    </motion.div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            <div className="col-12">
                <div className="card">
                    <h5 className="font-bold mb-4">Detail Logbook untuk {formatDate(selectedDate)}</h5>
                    <div className="grid">
                        {eventsForSelectedDate.length > 0 ? (
                            eventsForSelectedDate.map((event, index) => {
                                let borderColor = "border-gray-400";
                                if (event.status?.toLowerCase() === "pending") borderColor = "border-yellow-500";
                                else if (event.status?.toLowerCase() === "validated") borderColor = "border-green-500";
                                else if (event.status?.toLowerCase() === "rejected") borderColor = "border-red-500";
                                return (
                                    <div key={`detail-${event.id}`} className="col-12 md:col-6 lg:col-4">
                                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}>
                                            {/* Ganti warna border sesuai status logbook */}
                                            <Card className={`p-1 border-left-3 ${borderColor}`}>
                                                <div className="flex justify-content-between align-items-start mb-2">
                                                    <h6 className="my-0 text-base">{event.itemName}</h6>
                                                    <i className="pi pi-book text-xl text-green-500" />
                                                </div>
                                                <p className="text-xs text-color-secondary mt-1 mb-2 line-clamp-2">{event.deskripsi}</p>
                                                <div className="text-sm mt-2">
                                                    <div className="flex align-items-center mb-2">
                                                        <i className="pi pi-info-circle mr-2 text-color-secondary"></i>
                                                        <span className="font-medium">Status:</span>
                                                        <span className={classNames("ml-1", getStatusStyle(event.status))}>{event.status}</span>
                                                    </div>
                                                </div>
                                                <div className="text-sm mt-2">
                                                    <div className="flex align-items-center mb-2">
                                                        <i className="pi pi-map-marker mr-2 text-color-secondary"></i>
                                                        <span className="font-medium">Kehadiran:</span>
                                                        <span className={classNames("ml-1", getStatusStyle(event.kehadiran))}>{event.kehadiran}</span>
                                                    </div>
                                                </div>
                                                <div className="text-sm mt-2">
                                                    <div className="flex align-items-center mb-2">
                                                        <i className="pi pi-bolt mr-2 text-color-secondary"></i>
                                                        <span className="font-medium">Kegiatan:</span>
                                                        <span className={classNames("ml-1", getStatusStyle(event.title))}>{event.title}</span>
                                                    </div>
                                                </div>
                                            </Card>
                                        </motion.div>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="col-12">
                                <p className="text-color-secondary text-center py-4">Tidak ada logbook untuk tanggal ini.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Schedules;
