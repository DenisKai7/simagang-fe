import React, { useRef, useState, useEffect } from 'react';
import { Panel } from 'primereact/panel';
import { Button } from 'primereact/button';
import { InputTextarea } from 'primereact/inputtextarea';
import { Calendar } from 'primereact/calendar';
import { Toast } from 'primereact/toast';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import CustomFileUpload from './CustomFileUpload';

const PendaftaranForm = ({
    formData,
    onFormDataChange,
    files,
    onFileChange,
    pendaftaranData,
    collapsed,
    isSubmitting,
    accessToken,
    onSuccess,
    ktpId,
    onDeleteSuccess
}) => {
    const toast = useRef(null);
    const [hasSubmitAttempt, setHasSubmitAttempt] = useState(false);

    // Sinkronisasi formData jika pendaftaranData berubah
    useEffect(() => {
        if (pendaftaranData) {
            onFormDataChange({
                motivation_letter: pendaftaranData.motivation_letter || '',
                start_date: pendaftaranData.start_date ? new Date(pendaftaranData.start_date) : null,
                end_date: pendaftaranData.end_date ? new Date(pendaftaranData.end_date) : null,
            });
        } else {
            onFormDataChange({
                motivation_letter: '',
                start_date: null,
                end_date: null,
            });
        }
        // eslint-disable-next-line
    }, [pendaftaranData]);

    // Validation functions
    const isMotivationValid = (motivation) => {
        return motivation && motivation.trim().length >= 50;
    };

    const getMotivationClass = () => {
        return hasSubmitAttempt && !isMotivationValid(formData.motivation_letter) ? 'p-invalid' : '';
    };    const handleSubmit = async (e) => {
        if (e && e.preventDefault) {
            e.preventDefault();
        }
        setHasSubmitAttempt(true);

        // Validation
        if (!isMotivationValid(formData.motivation_letter)) {
            toast.current.show({
                severity: 'warn',
                summary: 'Peringatan',
                detail: 'Motivasi minimal harus 50 karakter.'
            });
            return;
        }
        if (!formData.start_date || !formData.end_date) {
            toast.current.show({
                severity: 'warn',
                summary: 'Peringatan',
                detail: 'Tanggal mulai dan selesai wajib diisi.'
            });
            return;
        }
        if (!files.ktpFile && !pendaftaranData?.ktp_file_path) {
            toast.current.show({
                severity: 'warn',
                summary: 'Peringatan',
                detail: 'File KTP wajib diisi.'
            });
            return;
        }
        if (!files.cvFile && !pendaftaranData?.cv_file_path) {
            toast.current.show({
                severity: 'warn',
                summary: 'Peringatan',
                detail: 'File CV wajib diisi.'
            });
            return;
        }
        if (!files.proposalFile && !pendaftaranData?.proposal_file_path) {
            toast.current.show({
                severity: 'warn',
                summary: 'Peringatan',
                detail: 'File Proposal wajib diisi.'
            });
            return;
        }

        const submissionData = new FormData();
        submissionData.append('motivation_letter', formData.motivation_letter);
        submissionData.append('start_date', formData.start_date.toISOString().split('T')[0]);
        submissionData.append('end_date', formData.end_date.toISOString().split('T')[0]);

        if (files.cvFile) submissionData.append('cv', files.cvFile);
        if (files.ktpFile) submissionData.append('ktp', files.ktpFile);
        if (files.proposalFile) submissionData.append('proposal', files.proposalFile);
        if (files.sertifikatFile) submissionData.append('certificate', files.sertifikatFile);        try {
            const response = await fetch('/api/users/pendaftaran', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                },
                body: submissionData
            });

            const result = await response.json();
            if (!response.ok) throw new Error(result.message);

            toast.current.show({
                severity: 'success',
                summary: 'Berhasil',
                detail: 'Pendaftaran berhasil dikirim/diperbarui!'
            });

            // Clear uploaded files after successful submission so it shows the fetched files
            onFileChange('ktpFile', null);
            onFileChange('cvFile', null);
            onFileChange('proposalFile', null);
            onFileChange('sertifikatFile', null);

            // Call onSuccess to refresh data
            onSuccess();

        } catch (error) {
            toast.current.show({
                severity: 'error',
                summary: 'Gagal',
                detail: error.message
            });        }
    };

    const handleCancelApplication = async () => {
        try {
            // Delete pendaftaran first if it exists
            if (pendaftaranData?.id) {
                const pendaftaranResponse = await fetch(`/api/users/pendaftaran/${pendaftaranData.id}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${accessToken}`
                    }
                });

                if (!pendaftaranResponse.ok) {
                    const errorData = await pendaftaranResponse.json();
                    throw new Error(errorData.message || 'Gagal menghapus pendaftaran.');
                }
            }

            // Delete KTP if it exists
            if (ktpId) {
                const ktpResponse = await fetch(`/api/users/ktp/${ktpId}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${accessToken}`
                    }
                });

                if (!ktpResponse.ok) {
                    const errorData = await ktpResponse.json();
                    throw new Error(errorData.message || 'Gagal menghapus data KTP.');
                }
            }

            toast.current.show({
                severity: 'success',
                summary: 'Berhasil',
                detail: 'Pendaftaran berhasil dibatalkan dan data telah dihapus!'
            });

            // Call success callbacks
            if (onDeleteSuccess) {
                onDeleteSuccess();
            }
            onSuccess();

        } catch (error) {
            toast.current.show({
                severity: 'error',
                summary: 'Error',
                detail: error.message
            });
        }
    };    const confirmCancelApplication = () => {
        const isRejected = pendaftaranData?.status?.toLowerCase() === 'rejected';
        const message = isRejected
            ? 'Apakah Anda yakin ingin membersihkan data? Data KTP dan pendaftaran akan dihapus permanen.'
            : 'Apakah Anda yakin ingin membatalkan pendaftaran? Data KTP dan pendaftaran akan dihapus permanen.';
        const header = isRejected ? 'Konfirmasi Bersihkan Data' : 'Konfirmasi Pembatalan';
        const acceptLabel = isRejected ? 'Ya, Bersihkan' : 'Ya, Batalkan';
        const rejectDetail = isRejected ? 'Pembersihan data dibatalkan' : 'Pembatalan pendaftaran dibatalkan';

        confirmDialog({
            message: message,
            header: header,
            icon: 'pi pi-exclamation-triangle',
            accept: handleCancelApplication,
            reject: () => {
                toast.current?.show({
                    severity: 'info',
                    summary: 'Dibatalkan',
                    detail: rejectDetail
                });
            },
            acceptLabel: acceptLabel,
            rejectLabel: 'Tidak',
            acceptClassName: 'p-button-danger'
        });
    };const confirmUpdateApplication = () => {
        const isRejected = pendaftaranData?.status?.toLowerCase() === 'rejected';
        const message = isRejected
            ? 'Memperbarui pendaftaran akan mengubah status kembali menjadi PENDING. Apakah Anda yakin ingin melanjutkan?'
            : 'Apakah Anda yakin ingin memperbarui pendaftaran ini?';

        confirmDialog({
            message: message,
            header: 'Konfirmasi Perbarui Pendaftaran',
            icon: 'pi pi-exclamation-triangle',
            accept: handleSubmit,
            reject: () => {
                toast.current?.show({
                    severity: 'info',
                    summary: 'Dibatalkan',
                    detail: 'Pembaruan pendaftaran dibatalkan'
                });
            },
            acceptLabel: 'Ya, Perbarui',
            rejectLabel: 'Batal',
            acceptClassName: 'p-button-warning'
        });
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();

        // If updating existing pendaftaran, show confirmation
        if (pendaftaranData?.id) {
            confirmUpdateApplication();
        } else {
            // For new pendaftaran, submit directly
            await handleSubmit(e);
        }
    };

    // Check if update is allowed based on status
    const isUpdateAllowed = () => {
        if (!pendaftaranData) return true; // New pendaftaran
        return ['pending', 'rejected'].includes(pendaftaranData.status?.toLowerCase());
    };

    return (
        <>
            <Toast ref={toast} />
            <ConfirmDialog />
            <Panel header="2. Detail Pendaftaran & Upload Dokumen" className="mb-4" collapsed={collapsed}>
                <form onSubmit={handleFormSubmit} className="p-fluid">
                    {/* Detail Pendaftaran Section */}
                    <h6 className="mt-0">Detail Pendaftaran Magang</h6><div className="field">
                        <label htmlFor="motivation">Motivasi <span style={{color: 'red'}}>*</span></label>
                        <InputTextarea
                            id="motivation"
                            value={formData.motivation_letter}
                            onChange={(e) => onFormDataChange({ ...formData, motivation_letter: e.target.value })}
                            rows={5}
                            required
                            className={getMotivationClass()}
                        />
                        <small className="p-text-secondary">
                            {formData.motivation_letter ? formData.motivation_letter.length : 0}/50 karakter minimum
                        </small>
                    </div>
                    <div className="formgrid grid">
                        <div className="field col-12 md:col-6">
                            <label htmlFor="startDate">Tanggal Mulai <span style={{color: 'red'}}>*</span></label>
                            <Calendar
                                id="startDate"
                                value={formData.start_date}
                                onChange={(e) => onFormDataChange({ ...formData, start_date: e.value })}
                                showIcon
                                dateFormat="dd/mm/yy"
                                required

                            />
                        </div>
                        <div className="field col-12 md:col-6">
                            <label htmlFor="endDate">Tanggal Selesai <span style={{color: 'red'}}>*</span></label>
                            <Calendar
                                id="endDate"
                                value={formData.end_date}
                                onChange={(e) => onFormDataChange({ ...formData, end_date: e.value })}
                                showIcon
                                dateFormat="dd/mm/yy"
                                required
                            />
                        </div>
                    </div>

                    {/* Upload Dokumen Section */}
                    <h6 className="mt-4">Upload Dokumen Pendukung</h6>
                    <div className="formgrid grid">
                        <div className="field col-12 md:col-6 lg:col-3">
                            <CustomFileUpload
                                file={files.ktpFile}
                                setFile={(file) => onFileChange('ktpFile', file)}
                                existingFileUrl={pendaftaranData?.ktp_file_path}
                                label={<span>KTP (Scan) <span style={{color: 'red'}}>*</span></span>}
                                accept="image/*"
                            />
                        </div>
                        <div className="field col-12 md:col-6 lg:col-3">
                            <CustomFileUpload
                                file={files.cvFile}
                                setFile={(file) => onFileChange('cvFile', file)}
                                existingFileUrl={pendaftaranData?.cv_file_path}
                                label={<span>CV <span style={{color: 'red'}}>*</span></span>}
                                accept=".pdf"
                            />
                        </div>
                        <div className="field col-12 md:col-6 lg:col-3">
                            <CustomFileUpload
                                file={files.proposalFile}
                                setFile={(file) => onFileChange('proposalFile', file)}
                                existingFileUrl={pendaftaranData?.proposal_file_path}
                                label={<span>Proposal <span style={{color: 'red'}}>*</span></span>}
                                accept=".pdf"
                            />
                        </div>
                        <div className="field col-12 md:col-6 lg:col-3">
                            <CustomFileUpload
                                file={files.sertifikatFile}
                                setFile={(file) => onFileChange('sertifikatFile', file)}
                                existingFileUrl={pendaftaranData?.certificate_file_path}
                                label="Sertifikat"
                                accept=".pdf,image/*"
                            />
                        </div>
                    </div>                    <div className={`flex gap-3 mt-4 ${pendaftaranData ? 'flex-row' : 'flex-column'}`}>
                        {(pendaftaranData) && (
                            <Button
                                type="button"
                                label={pendaftaranData.status == "rejected" ? "Bersihkan Data" :"Batalkan Pendaftaran"}
                                icon="pi pi-times"
                                className={`p-button-danger ${pendaftaranData ? 'flex-1' : 'w-full'}`}
                                onClick={confirmCancelApplication}
                            />
                        )}
                        <Button
                            type="submit"
                            label={pendaftaranData ? "Perbarui Pendaftaran" : "Submit Pendaftaran"}
                            icon="pi pi-check"
                            loading={isSubmitting}
                            disabled={pendaftaranData && !isUpdateAllowed()}
                            className={`p-button-success ${pendaftaranData ? 'flex-1' : 'w-full'}`}
                        />
                    </div>
                </form>
            </Panel>
        </>
    );
};

export default PendaftaranForm;
