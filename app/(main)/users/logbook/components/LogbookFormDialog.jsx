"use client";

import React, { useState, useEffect } from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { InputTextarea } from 'primereact/inputtextarea';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { useAuth } from '../../../../../layout/context/AuthContext';
import TimePicker from './TimePicker';
import ProjectSelector from './ProjectSelector';

const LogbookFormDialog = ({ visible, onHide, logbook, fetchLogbooks, showToast, allLogbooks }) => {
    const { accessToken, logout } = useAuth();

    // State Awal yang Aman
    const getInitialFormData = () => ({
        date: null,
        attendance: '',
        project_ids: [],
        activity: '',
        description: '',
        start_time: '',
        end_time: '',
    });

    const [formData, setFormData] = useState(getInitialFormData());
    const [projects, setProjects] = useState([]);
    const [allProjects, setAllProjects] = useState([]);
    const [loading, setLoading] = useState(false);

    const attendanceOptions = [
        { label: 'WFO (Work From Office)', value: 'wfo' },
        { label: 'WFH (Work From Home)', value: 'wfh' },
        { label: 'Izin', value: 'leave' },
        { label: 'Sakit', value: 'sick' }
    ];
    useEffect(() => {
        if (!visible || !accessToken) return;

        const fetchProjects = async () => {
            try {
                const response = await fetch('/api/users/projects', {
                    headers: { 'Authorization': `Bearer ${accessToken}` }
                });

                if (response.status === 401) {
                    logout();
                    return;
                }

                const result = await response.json();
                if (response.ok) {
                    // Store all projects with full data including dates
                    setAllProjects(result.data.projects || result.data || []);

                    // Create project options for dropdown
                    const projectOptions = (result.data.projects || result.data || []).map(project => ({
                        label: project.name,
                        value: project.id
                    }));
                    setProjects(projectOptions);
                } else {
                    showToast('error', 'Error', result.message || 'Gagal memuat data proyek');
                }
            } catch (error) {
                showToast('error', 'Error', 'Gagal memuat data proyek');
            }
        };

        fetchProjects();
    }, [visible, accessToken, logout, showToast]);    // Auto-fill projects berdasarkan tanggal yang dipilih
    useEffect(() => {
        if (formData.date && allProjects.length > 0) {
            const selectedDate = new Date(formData.date);
            const availableProjects = [];

            allProjects.forEach(project => {
                // Jika project tidak memiliki start_date dan end_date (berlaku sepanjang waktu)
                if (!project.start_date && !project.end_date) {
                    availableProjects.push(project.id);
                    return;
                }

                // Jika project memiliki range tanggal
                const startDate = project.start_date ? new Date(project.start_date) : null;
                const endDate = project.end_date ? new Date(project.end_date) : null;

                const isInRange = (!startDate || selectedDate >= startDate) &&
                                 (!endDate || selectedDate <= endDate);

                if (isInRange) {
                    availableProjects.push(project.id);
                }
            });

            // Auto-fill hanya untuk entri baru, untuk edit tetap mempertahankan pilihan user
            if (!logbook && availableProjects.length > 0) {
                setFormData(prev => ({
                    ...prev,
                    project_ids: availableProjects
                }));
            }

            // Filter projects options berdasarkan tanggal yang dipilih
            const filteredProjectOptions = projects.filter(project =>
                availableProjects.includes(project.value)
            );

            // Update available projects untuk dropdown
            if (filteredProjectOptions.length !== projects.length) {
                setProjects(projects); // Keep all projects but show indication which ones are available
            }
        }
    }, [formData.date, allProjects, logbook, projects]);// Inisialisasi form saat 'logbook' (untuk edit) berubah
    useEffect(() => {
        if (visible && logbook) {
            // Pastikan logbook.date adalah string yang valid sebelum di-parse
            const dateValue = logbook.date && typeof logbook.date === 'string'
                ? new Date(logbook.date)
                : null;

            // Cek apakah hasil parsing tanggal valid, jika tidak, set ke null
            const validDate = dateValue && !isNaN(dateValue.getTime()) ? dateValue : null;

            setFormData({
                date: validDate,
                attendance: logbook.attendance || '',
                project_ids: logbook.projects ? logbook.projects.map(p => p.id) : [],
                activity: logbook.activity || '',
                description: logbook.description || '',
                start_time: logbook.start_time || '',
                end_time: logbook.end_time || '',
            });
        } else {
            setFormData(getInitialFormData());
        }
    }, [logbook, visible]);
    useEffect(() => {
        if (formData.attendance === 'leave' || formData.attendance === 'sick') {
            setFormData(prev => ({
                ...prev,
                project_ids: [],
                activity: '',
                description: '',
                start_time: '',
                end_time: '',
            }));
        }
    }, [formData.attendance]);    const handleInputChange = (e, name) => {
        const value = e.target ? e.target.value : e.value;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    // Get available projects for selected date
    const getAvailableProjects = () => {
        if (!formData.date || !allProjects.length) return [];

        const selectedDate = new Date(formData.date);
        return allProjects.filter(project => {
            if (!project.start_date && !project.end_date) return true;

            const startDate = project.start_date ? new Date(project.start_date) : null;
            const endDate = project.end_date ? new Date(project.end_date) : null;

            return (!startDate || selectedDate >= startDate) &&
                   (!endDate || selectedDate <= endDate);
        });
    };

    // Create enhanced project options with availability info
    const getProjectOptions = () => {
        const availableProjectIds = getAvailableProjects().map(p => p.id);

        return projects.map(project => ({
            ...project,
            disabled: formData.date && !availableProjectIds.includes(project.value),
            label: formData.date && !availableProjectIds.includes(project.value)
                ? `${project.label} (Tidak tersedia untuk tanggal ini)`
                : project.label
        }));
    };    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validasi frontend sebelum submit
        if (!formData.date || !formData.attendance) {
            showToast('warn', 'Peringatan', 'Tanggal dan Kehadiran wajib diisi.');
            return;
        }

        // Validasi kegiatan untuk WFO/WFH
        if ((formData.attendance === 'wfo' || formData.attendance === 'wfh') && (!formData.activity || formData.activity.trim().length < 5)) {
            showToast('warn', 'Peringatan', 'Kegiatan minimal 5 karakter untuk WFO/WFH.');
            return;
        }        // Helper untuk format tanggal kembali ke YYYY-MM-DD dengan timezone yang benar
        const toYYYYMMDD = (date) => {
            if (!date) return null;
            // Gunakan local timezone untuk menghindari masalah UTC offset
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        };        const selectedDateStr = toYYYYMMDD(formData.date);

        const conflictingEntry = allLogbooks.find(lb => {
            // Normalisasi tanggal untuk perbandingan yang akurat
            const entryDateStr = lb.date ? toYYYYMMDD(new Date(lb.date)) : null;
            if (entryDateStr !== selectedDateStr) return false;
            // Abaikan entri yang sedang diedit saat pengecekan
            if (logbook && lb.id === logbook.id) return false;
            return ['pending', 'validated'].includes(lb.status);
        });

        if (conflictingEntry) {
            showToast('error', 'Gagal', 'Tanggal ini sudah terisi oleh logbook dengan status Pending atau Validated.');
            return;
        }setLoading(true);

        const payload = {
            date: selectedDateStr,
            attendance: formData.attendance,
            activity: (formData.attendance === 'leave' || formData.attendance === 'sick') ? null : formData.activity || null,
            description: (formData.attendance === 'leave' || formData.attendance === 'sick') ? null : formData.description || null,
            start_time: (formData.attendance === 'leave' || formData.attendance === 'sick') ? null : formData.start_time || null,
            end_time: (formData.attendance === 'leave' || formData.attendance === 'sick') ? null : formData.end_time || null,
            project_ids: (formData.attendance === 'leave' || formData.attendance === 'sick') ? null :
                        (formData.project_ids && formData.project_ids.length > 0 ? formData.project_ids : null)
        };

        try {
            const url = logbook ? `/api/users/logbook/${logbook.id}` : '/api/users/logbook';
            const method = logbook ? 'PATCH' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${accessToken}`
                },
                body: JSON.stringify(payload)
            });

            const result = await response.json();
            if (!response.ok) {
                const errorMessage = result.message || (result.details && result.details.join(', ')) || 'Gagal menyimpan data';
                throw new Error(errorMessage);
            }

            showToast('success', 'Berhasil', logbook ? 'Data berhasil diupdate' : 'Data berhasil ditambahkan');
            fetchLogbooks();
            onHide();
        } catch (error) {
            showToast('error', 'Error', error.message);
            if (error.message.includes('Unauthorized')) logout();
        } finally {
            setLoading(false);
        }
    };const showActivityFields = formData.attendance === 'wfo' || formData.attendance === 'wfh';

    return (
        <Dialog visible={visible} onHide={onHide} header={logbook ? 'Edit Logbook' : 'Tambah Logbook'} modal style={{ width: '32rem' }}>
            <form onSubmit={handleSubmit} className="p-fluid grid gap-3 mt-4">
                <div className="field col-12">
                    <label htmlFor="attendance">Kehadiran</label>
                    <Dropdown
                        id="attendance"
                        value={formData.attendance}
                        options={attendanceOptions}
                        onChange={(e) => handleInputChange(e, 'attendance')}
                        placeholder="Pilih Kehadiran"
                        required
                    />
                </div>
                <div className="field col-12">
                    <label htmlFor="date">Tanggal</label>
                    <Calendar
                        id="date"
                        value={formData.date} // Sekarang selalu menerima objek Date atau null
                        onChange={(e) => handleInputChange(e, 'date')}
                        dateFormat="dd/mm/yy"
                        required
                        showIcon
                    />
                </div>
                {showActivityFields && (
                    <>
                        <ProjectSelector
                            value={formData.project_ids}
                            options={projects}
                            onChange={(e) => handleInputChange(e, 'project_ids')}
                            availableProjects={getAvailableProjects()}
                            date={formData.date}
                            getProjectOptions={getProjectOptions}
                        />

                        <div className="field col-12">
                            <label htmlFor="activity">Kegiatan <span className="text-red-500">*</span></label>
                            <InputTextarea
                                id="activity"
                                value={formData.activity}
                                onChange={(e) => handleInputChange(e, 'activity')}
                                rows={3}
                                autoResize
                                required={showActivityFields}
                                placeholder="Jelaskan kegiatan yang dilakukan (minimal 5 karakter)"
                            />
                        </div>

                        <div className="field col-12">
                            <label htmlFor="description">Deskripsi</label>
                            <InputTextarea
                                id="description"
                                value={formData.description}
                                onChange={(e) => handleInputChange(e, 'description')}
                                rows={3}
                                autoResize
                                placeholder="Deskripsi tambahan (opsional)"
                            />
                        </div>

                        <div className="field col-6">
                            <TimePicker
                                id="start_time"
                                value={formData.start_time}
                                onChange={(e) => handleInputChange(e, 'start_time')}
                                label="Jam Mulai"
                                placeholder="Pilih jam mulai"
                            />
                        </div>

                        <div className="field col-6">
                            <TimePicker
                                id="end_time"
                                value={formData.end_time}
                                onChange={(e) => handleInputChange(e, 'end_time')}
                                label="Jam Selesai"
                                placeholder="Pilih jam selesai"
                            />
                        </div>
                    </>
                )}
                <div className="col-12 flex justify-content-end gap-2 mt-4">
                    <Button type="button" label="Batal" icon="pi pi-times" onClick={onHide} className="p-button-text" />
                    <Button type="submit" label={logbook ? 'Update' : 'Simpan'} icon="pi pi-check" loading={loading} />
                </div>
            </form>
        </Dialog>
    );
};

export default LogbookFormDialog;
