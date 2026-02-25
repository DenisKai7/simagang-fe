import React, { useState, useRef } from 'react';
import { Panel } from 'primereact/panel';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { Toast } from 'primereact/toast';

const KtpForm = ({
    personalData,
    onPersonalDataChange,
    onSubmit,
    collapsed,
    onScanClick,
    accessToken,
    onScanDataReceived,
    ktpId,
    pendaftaranData,
    onDeleteSuccess
}) => {
    const toast = useRef(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorNIK, setErrorNIK] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorNIK("");
        if (!personalData.nik || !personalData.nama) {
            toast.current.show({
                severity: 'warn',
                summary: 'Peringatan',
                detail: 'NIK dan Nama wajib diisi.'
            });
            return;
        }
        if (personalData.nik.length !== 16) {
            setErrorNIK("NIK harus 16 digit");
            return;
        }

        setIsSubmitting(true);
        const ktpData = {
            nik: personalData.nik,
            nama: personalData.nama,
            tempat_lahir: personalData.tempat_tgl_lahir.split(',')[0]?.trim() || '',
            tgl_lahir: personalData.tempat_tgl_lahir.split(',')[1]?.trim() || '',
            jenis_kelamin: personalData.jenis_kelamin,
            alamat: personalData.alamat,
            rt_rw: personalData.rt_rw,
            kel_desa: personalData.desa,
            kecamatan: personalData.kecamatan,
            kabupaten: personalData.kabupaten,
            provinsi: personalData.provinsi,
            agama: personalData.agama,
            status_perkawinan: personalData.status_perkawinan,
            pekerjaan: personalData.pekerjaan,
            kewarganegaraan: personalData.kewarganegaraan
        };

        try {
            const response = await fetch('/api/users/ktp', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${accessToken}`
                },
                body: JSON.stringify(ktpData)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Gagal menyimpan data KTP.');
            }

            const result = await response.json();
            onSubmit(result.data);
            toast.current.show({
                severity: 'success',
                summary: 'Berhasil',
                detail: 'Data KTP berhasil disimpan!'
            });
        } catch (error) {
            toast.current.show({
                severity: 'error',
                summary: 'Error',
                detail: error.message
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <>
            <Toast ref={toast} />
            <Panel header="1. Data KTP" className="mb-4" collapsed={collapsed}>
                <form onSubmit={handleSubmit} className="p-fluid">
                    <div className="mb-3">
                        <Button
                            type="button"
                            icon="pi pi-camera"
                            className="p-button-info p-button-outlined w-full"
                            label="Scan KTP untuk Mengisi Otomatis"
                            onClick={onScanClick}
                        />
                    </div>

                    <div className="formgrid grid">
                        <div className="field col-12 md:col-6">
                            <label htmlFor="nik">NIK <span style={{color: 'red'}}>*</span></label>
                            <InputText
                                id="nik"
                                name="nik"
                                value={personalData.nik}
                                onChange={onPersonalDataChange}
                                required
                            />
                            {errorNIK && <small style={{ color: 'red' }}>{errorNIK}</small>}
                        </div>
                        <div className="field col-12 md:col-6">
                            <label htmlFor="nama">Nama Lengkap <span style={{color: 'red'}}>*</span></label>
                            <InputText
                                id="nama"
                                name="nama"
                                value={personalData.nama}
                                onChange={onPersonalDataChange}
                                required
                            />
                        </div>
                        <div className="field col-12 md:col-6">
                            <label htmlFor="jenis_kelamin">Jenis Kelamin <span style={{color: 'red'}}>*</span></label>
                            <InputText
                                id="jenis_kelamin"
                                name="jenis_kelamin"
                                value={personalData.jenis_kelamin}
                                onChange={onPersonalDataChange}
                            />
                        </div>
                        <div className="field col-12 md:col-6">
                            <label htmlFor="tempat_tgl_lahir">Tempat/Tgl Lahir <span style={{color: 'red'}}>*</span></label>
                            <InputText
                                id="tempat_tgl_lahir"
                                name="tempat_tgl_lahir"
                                value={personalData.tempat_tgl_lahir}
                                onChange={onPersonalDataChange}
                            />
                        </div>
                        <div className="field col-12">
                            <label htmlFor="alamat">Alamat <span style={{color: 'red'}}>*</span></label>
                            <InputTextarea
                                id="alamat"
                                name="alamat"
                                value={personalData.alamat}
                                onChange={onPersonalDataChange}
                                rows={2}
                            />
                        </div>
                        <div className="field col-12 md:col-6">
                            <label htmlFor="rt_rw">RT/RW <span style={{color: 'red'}}>*</span></label>
                            <InputText
                                id="rt_rw"
                                name="rt_rw"
                                value={personalData.rt_rw}
                                onChange={onPersonalDataChange}
                            />
                        </div>
                        <div className="field col-12 md:col-6">
                            <label htmlFor="desa">Desa/Kelurahan <span style={{color: 'red'}}>*</span></label>
                            <InputText
                                id="desa"
                                name="desa"
                                value={personalData.desa}
                                onChange={onPersonalDataChange}
                            />
                        </div>
                        <div className="field col-12 md:col-6">
                            <label htmlFor="kecamatan">Kecamatan <span style={{color: 'red'}}>*</span></label>
                            <InputText
                                id="kecamatan"
                                name="kecamatan"
                                value={personalData.kecamatan}
                                onChange={onPersonalDataChange}
                            />
                        </div>
                        <div className="field col-12 md:col-6">
                            <label htmlFor="kabupaten">Kabupaten/Kota <span style={{color: 'red'}}>*</span></label>
                            <InputText
                                id="kabupaten"
                                name="kabupaten"
                                value={personalData.kabupaten}
                                onChange={onPersonalDataChange}
                            />
                        </div>
                        <div className="field col-12">
                            <label htmlFor="provinsi">Provinsi <span style={{color: 'red'}}>*</span></label>
                            <InputText
                                id="provinsi"
                                name="provinsi"
                                value={personalData.provinsi}
                                onChange={onPersonalDataChange}
                            />
                        </div>
                        <div className="field col-12 md:col-6">
                            <label htmlFor="agama">Agama</label>
                            <InputText
                                id="agama"
                                name="agama"
                                value={personalData.agama}
                                onChange={onPersonalDataChange}
                            />
                        </div>
                        <div className="field col-12 md:col-6">
                            <label htmlFor="status_perkawinan">Status Perkawinan</label>
                            <InputText
                                id="status_perkawinan"
                                name="status_perkawinan"
                                value={personalData.status_perkawinan}
                                onChange={onPersonalDataChange}
                            />
                        </div>
                        <div className="field col-12 md:col-6">
                            <label htmlFor="pekerjaan">Pekerjaan</label>
                            <InputText
                                id="pekerjaan"
                                name="pekerjaan"
                                value={personalData.pekerjaan}
                                onChange={onPersonalDataChange}
                            />
                        </div>
                        <div className="field col-12 md:col-6">
                            <label htmlFor="kewarganegaraan">Kewarganegaraan <span style={{color: 'red'}}>*</span></label>
                            <InputText
                                id="kewarganegaraan"
                                name="kewarganegaraan"
                                value={personalData.kewarganegaraan}
                                onChange={onPersonalDataChange}
                            />
                        </div>
                    </div>
                    <div className="flex justify-content-end">
                        <Button
                            type="submit"
                            label={ktpId ? "Perbarui Data KTP" : "Simpan Data KTP & Lanjutkan"}
                            icon={ktpId ? "pi pi-save" : "pi pi-arrow-right"}
                            loading={isSubmitting}
                        />
                    </div>
                </form>
            </Panel>
        </>
    );
};

export default KtpForm;
