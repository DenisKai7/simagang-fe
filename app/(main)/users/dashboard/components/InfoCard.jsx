import React from "react";

const InfoCard = ({ data }) => {
    if (!data) {
        return null;
    }

    // Format data sesuai response API
    const pendaftaranStatus = data.pendaftaran_status;
    const statusMagang = data.status_magang;
    const sisaWaktuMagang = data.sisa_waktu_magang;
    const logbookHariIni = data.logbook_hari_ini;
    const sertifikat = data.sertifikat;

    return (
        <div className="grid">
            <div className="col-12 md:col-6 lg:col-3">
                <div className="surface-0 shadow-2 p-3 border-1 border-50 border-round">
                    <div className="flex justify-content-between mb-3">
                        <div>
                            <span className="block text-500 font-medium mb-3">Pendaftaran</span>
                            <div
                                className={`text-900 font-medium text-xl ${
                                    pendaftaranStatus === "approved" ? "text-green-500" : pendaftaranStatus === "pending" ? "text-yellow-500" : pendaftaranStatus === "rejected" ? "text-red-500" : "text-gray-500"
                                }`}
                            >
                                {pendaftaranStatus === "approved" ? "Diterima" : pendaftaranStatus === "pending" ? "Pending" : pendaftaranStatus === "rejected" ? "Ditolak" : "-"}
                            </div>
                        </div>
                        <div className="flex align-items-center justify-content-center bg-blue-100 border-round" style={{ width: "2.5rem", height: "2.5rem" }}>
                            <i className="pi pi-user-edit text-blue-500 text-xl" />
                        </div>
                    </div>
                    <span className="text-sm text-500">
                        {pendaftaranStatus === "pending"
                            ? "Pendaftaran sedang diproses"
                            : pendaftaranStatus === "rejected"
                            ? "Pendaftaran ditolak"
                            : "pendaftaran telah diterima"}
                    </span>
                </div>
            </div>

            <div className="col-12 md:col-6 lg:col-3">
                <div className="surface-0 shadow-2 p-3 border-1 border-50 border-round">
                    <div className="flex justify-content-between mb-3">
                        <div>
                            <span className="block text-500 font-medium mb-3">Logbook Hari Ini</span>
                            <div className={`text-900 font-medium text-xl ${logbookHariIni?.status === "validated" ? "text-green-500" : logbookHariIni?.status === "pending" ? "text-yellow-500" : "text-red-500"}`}>
                                {logbookHariIni ? (logbookHariIni.status === "pending" ? "Pending" : logbookHariIni.status === "validated" ? "Validated" : "Ditolak") : "Belum ada"}
                            </div>
                        </div>
                        <div className="flex align-items-center justify-content-center bg-orange-100 border-round" style={{ width: "2.5rem", height: "2.5rem" }}>
                            <i className="pi pi-book text-orange-500 text-xl" />
                        </div>
                    </div>
                    <span className="text-sm text-500">{logbookHariIni ? `Tanggal: ${new Date(logbookHariIni.tanggal).toLocaleDateString("id-ID")}` : "Harap isi LogBook Anda"}</span>
                </div>
            </div>

            <div className="col-12 md:col-6 lg:col-3">
                <div className="surface-0 shadow-2 p-3 border-1 border-50 border-round">
                    <div className="flex justify-content-between mb-3">
                        <div>
                            <span className="block text-500 font-medium mb-3">Status Magang</span>
                            <div className={`text-900 font-medium text-xl ${statusMagang === "dalam_magang" ? "text-blue-500" : statusMagang === "lulus" ? "text-green-500" :  pendaftaranStatus === "rejected" ? "text-red-500" : "text-gray-500"}`}>
                                {statusMagang === "dalam_magang" ? "Sedang Berjalan" : statusMagang === "lulus" ? "Lulus" : statusMagang === "tidak_lulus" ? "Tidak Lulus" : "-"}
                            </div>
                        </div>
                        <div className="flex align-items-center justify-content-center bg-purple-100 border-round" style={{ width: "2.5rem", height: "2.5rem" }}>
                            <i className="pi pi-chart-line text-purple-500 text-xl" />
                        </div>
                    </div>
                    <span className="text-500 text-sm">{sisaWaktuMagang ? `Sisa ${sisaWaktuMagang} hari` : "Magang belum/selesai"}</span>
                </div>
            </div>

            <div className="col-12 md:col-6 lg:col-3">
                <div className="surface-0 shadow-2 p-3 border-1 border-50 border-round">
                    <div className="flex justify-content-between mb-3">
                        <div>
                            <span className="block text-500 font-medium mb-3">Sertifikat</span>
                            <div className={sertifikat ? "text-900 font-medium text-xl text-green-500" : "text-900 font-medium text-xl text-black-500"}>{sertifikat ? "Tersedia" : "Belum ada"}</div>
                        </div>
                        <div className="flex align-items-center justify-content-center bg-cyan-100 border-round" style={{ width: "2.5rem", height: "2.5rem" }}>
                            <i className="pi pi-book text-cyan-500 text-xl" />
                        </div>
                    </div>
                    <span className="text-500 text-sm">{sertifikat ? `Terbit: ${new Date(sertifikat.tanggal_terbit).toLocaleDateString("id-ID")}` : "Belum diterbitkan"}</span>
                </div>
            </div>
        </div>
    );
};

export default InfoCard;
