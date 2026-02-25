import React, { useRef } from 'react';
import { Panel } from 'primereact/panel';
import { Button } from 'primereact/button';
import { Toast } from 'primereact/toast';
import CustomFileUpload from './CustomFileUpload';

const DocumentUploadForm = ({
    files,
    onFileChange,
    onPreview,
    pendaftaranData,
    formData,
    collapsed,
    onPrevStep,
    isSubmitting,
    accessToken,
    onSuccess
}) => {
    const toast = useRef(null);

    const handleSubmit = async (e) => {
        e.preventDefault();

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
        if (files.sertifikatFile) submissionData.append('certificate', files.sertifikatFile);

        try {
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
            onSuccess();

        } catch (error) {
            toast.current.show({
                severity: 'error',
                summary: 'Gagal',
                detail: error.message
            });
        }
    };

    return (
        <>
            <Toast ref={toast} />
            <Panel header="3. Upload Dokumen Pendukung" className="mb-4" collapsed={collapsed}>
                <form onSubmit={handleSubmit} className="p-fluid">
                    <div className="formgrid grid">
                        <div className="field col-12 md:col-6 lg:col-3">
                            <CustomFileUpload
                                file={files.ktpFile}
                                setFile={(file) => onFileChange('ktpFile', file)}
                                onPreview={onPreview}
                                existingFileUrl={pendaftaranData?.ktp_file_path}
                                label="KTP (Scan)"
                                accept="image/*,.pdf"
                            />
                        </div>
                        <div className="field col-12 md:col-6 lg:col-3">
                            <CustomFileUpload
                                file={files.proposalFile}
                                setFile={(file) => onFileChange('proposalFile', file)}
                                onPreview={onPreview}
                                existingFileUrl={pendaftaranData?.proposal_file_path}
                                label="Proposal *"
                                accept=".pdf"
                                required
                            />
                        </div>
                        <div className="field col-12 md:col-6 lg:col-3">
                            <CustomFileUpload
                                file={files.cvFile}
                                setFile={(file) => onFileChange('cvFile', file)}
                                onPreview={onPreview}
                                existingFileUrl={pendaftaranData?.cv_file_path}
                                label="CV *"
                                accept=".pdf"
                                required
                            />
                        </div>
                        <div className="field col-12 md:col-6 lg:col-3">
                            <CustomFileUpload
                                file={files.sertifikatFile}
                                setFile={(file) => onFileChange('sertifikatFile', file)}
                                onPreview={onPreview}
                                existingFileUrl={pendaftaranData?.certificate_file_path}
                                label="Sertifikat"
                                accept=".pdf,image/*"
                            />
                        </div>
                    </div>

                    <div className="flex justify-content-between align-items-center mt-4">
                        <Button
                            type="button"
                            label="Kembali ke Detail Pendaftaran"
                            icon="pi pi-arrow-left"
                            className="p-button-outlined"
                            onClick={onPrevStep}
                        />
                        <Button
                            type="submit"
                            label={pendaftaranData ? "Perbarui Pendaftaran" : "Submit Pendaftaran"}
                            icon="pi pi-check"
                            loading={isSubmitting}
                            className="p-button-success"
                        />
                    </div>
                </form>
            </Panel>
        </>
    );
};

export default DocumentUploadForm;
