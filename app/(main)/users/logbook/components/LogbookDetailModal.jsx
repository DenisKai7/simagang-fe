"use client";

import React from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { Divider } from 'primereact/divider';
import { Avatar } from 'primereact/avatar';

const LogbookDetailModal = ({ visible, onHide, logbook}) => {
    if (!logbook) return null;

    // Fungsi untuk memformat tanggal
    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return "Invalid Date";
        return date.toLocaleDateString('id-ID', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    // Fungsi untuk memformat waktu
    const formatTime = (timeString) => {
        if (!timeString) return "N/A";
        return timeString.substring(0, 5);
    };    // Fungsi untuk mendapatkan tag kehadiran
    const getAttendanceTag = (attendance) => {
        if (!attendance) return null;
        const lowerAttendance = attendance.toLowerCase();
        let severity;
        let value;

        switch (lowerAttendance) {
            case 'wfo':
                severity = 'success';
                value = 'WFO (Work From Office)';
                break;
            case 'wfh':
                severity = 'info';
                value = 'WFH (Work From Home)';
                break;
            case 'sick':
                severity = 'danger';
                value = 'Sakit';
                break;
            case 'leave':
                severity = 'warning';
                value = 'Izin';
                break;
            default:
                severity = 'secondary';
                value = attendance.charAt(0).toUpperCase() + attendance.slice(1);
                break;
        }
        return <Tag severity={severity} value={value} />;
    };

    // Fungsi untuk mendapatkan tag status
    const getStatusTag = (status) => {
        if (!status) return null;
        const statusMap = {
            pending: 'warning',
            validated: 'success',
            rejected: 'danger'
        };
        const severity = statusMap[status.toLowerCase()] || 'info';
        return <Tag severity={severity} value={status.charAt(0).toUpperCase() + status.slice(1)} />;
    };

    // Footer dialog
    const footer = (
        <div>
            <Button label="Tutup" icon="pi pi-times" onClick={onHide} className="p-button-text" />
        </div>
    );    const isWorkDay = logbook.attendance === 'wfo' || logbook.attendance === 'wfh';

    return (
        <Dialog
            header="Detail Logbook Harian"
            visible={visible}
            style={{ width: '50rem', maxWidth: '90vw' }}
            onHide={onHide}
            modal
            footer={footer}
        >
             <div className="p-4">
                {/* Informasi Pengguna */}
                <div className="grid mb-4">
                    {/* Avatar */}
                    <div className="col-12 md:col-3 flex align-items-center justify-content-center md:justify-content-start">
                        <Avatar
                            image={logbook.user_avatar}
                            label={logbook.user_name ? logbook.user_name[0].toUpperCase() : 'P'}
                            shape="square"
                            className="p-2 border-1 surface-border border-round"
                            style={{ width: '100px', height: '100px', fontSize: '30px' }}
                        />
                    </div>

                    {/* Nama & Institusi */}
                    <div className="col-12 md:col-9 flex flex-column justify-content-center">
                        <p className="mb-1 font-medium text-xl text-gray-700">{logbook.user_name || 'N/A'}</p>
                        <p className="m-0 text-lg text-gray-500">{logbook.institution_name || 'N/A'}</p>
                    </div>
                </div>

                <Divider />

                {/* Informasi Logbook */}
                <div className="grid mb-4">
                    <div className="col-12 md:col-6">
                        <p className="font-semibold text-sm text-gray-500 mb-1">Tanggal</p>
                        <p className="m-0">{formatDate(logbook.date)}</p>
                    </div>
                    <div className="col-12 md:col-6">
                        <p className="font-semibold text-sm text-gray-500 mb-1">Kehadiran</p>
                        <div>{getAttendanceTag(logbook.attendance)}</div>
                    </div>
                    {isWorkDay ? (
                        <>
                            <div className="col-12 md:col-6">
                                <p className="font-semibold text-sm text-gray-500 mb-1">Waktu Pengerjaan</p>
                                <p>{formatTime(logbook.start_time)} - {formatTime(logbook.end_time)}</p>
                            </div>
                        </>
                    ) : (
                        <div className="col-12 md:col-6">
                            <p className="font-semibold text-sm text-gray-500 mb-1">Waktu Pengerjaan</p>
                            <p>-</p>
                        </div>
                    )}

                    <div className="col-12 md:col-6">
                        <p className="font-semibold text-sm text-gray-500 mb-1">Status Validasi</p>
                        <div>{getStatusTag(logbook.status)}</div>
                    </div>

                    {/* Menampilkan validator jika status 'validated' */}
                    {logbook.status === 'validated' && (
                        <div className="col-12 md:col-6">
                            <p className="font-semibold text-sm text-gray-500 mb-1">Divalidasi Pada</p>
                            <p className="m-0">{formatDate(logbook.validated_at)}</p>
                        </div>
                    )}
                </div>

                <Divider />

                {/* Detail Kegiatan */}
                <div className="mt-4">
                    {isWorkDay ? (
                        <>
                            <p className="font-semibold text-sm text-gray-500 mb-1">Proyek</p>
                            <p className="m-0 mb-3">
                                {logbook.projects && logbook.projects.length > 0
                                    ? logbook.projects.map(p => p.name).join(', ')
                                    : 'Tidak terkait proyek'
                                }
                            </p>

                            <p className="font-semibold text-sm text-gray-500 mb-1">Kegiatan</p>
                            <p className="m-0 mb-3" style={{ whiteSpace: 'pre-wrap' }}>{logbook.activity || '-'}</p>

                            <p className="font-semibold text-sm text-gray-500 mb-1">Deskripsi</p>
                            <p className="m-0 mb-3" style={{ whiteSpace: 'pre-wrap' }}>{logbook.description || '-'}</p>
                        </>
                    ) : (
                        <div className="text-center p-3 bg-gray-100 border-round">
                            <p className="text-gray-600 m-0">Tidak ada detail aktivitas karena status kehadiran adalah {logbook.attendance}.</p>
                        </div>
                    )}
                </div>

                {/* Feedback Admin */}
                {(logbook.admin_feedback || logbook.status === 'rejected') && (
                    <>
                        <Divider />
                        <div className="mt-4">
                            <p className="font-semibold text-sm text-gray-500 mb-1">Feedback Admin</p>
                            <div className="p-3 border-1 border-orange-200 bg-orange-50 text-orange-700 border-round">
                                <p className="m-0" style={{ whiteSpace: 'pre-wrap' }}>
                                    {logbook.admin_feedback || 'Tidak ada feedback'}
                                </p>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </Dialog>
    );
};

export default LogbookDetailModal;
