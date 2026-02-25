import React from 'react';

const InfoCard = ({ data }) => {

     if (!data) {
         return null;
     }

     // Hitung total pendaftaran dan logbook dari data yang diterima
     const totalPendaftaran = data.pendaftaran.pending + data.pendaftaran.approved + data.pendaftaran.rejected;
     const totalLogbook = data.logbook.pending + data.logbook.approved + data.logbook.rejected;


  return (
      <div className="grid">
          <div className="col-12 md:col-6 lg:col-3">
              <div className="surface-0 shadow-2 p-3 border-1 border-50 border-round">
                  <div className="flex justify-content-between mb-3">
                      <div>
                          <span className="block text-500 font-medium mb-3">Pendaftaran</span>
                          <div className=" text-900 text-red-500 font-medium text-xl">{data.pendaftaran.pending} Pending</div>
                      </div>
                      <div className="flex align-items-center justify-content-center bg-blue-100 border-round" style={{ width: "2.5rem", height: "2.5rem" }}>
                          <i className="pi pi-user-edit text-blue-500 text-xl" />
                      </div>
                  </div>
                  <span className="text-sm text-green-500 font-medium">{data.pendaftaran.approved} Diterima </span>

                  <span className="text-sm text-500">dalam satu bulan</span>
              </div>
          </div>

          <div className="col-12 md:col-6 lg:col-3">
              <div className="surface-0 shadow-2 p-3 border-1 border-50 border-round">
                  <div className="flex justify-content-between mb-3">
                      <div>
                          <span className="block text-500 font-medium mb-3">Logbook</span>
                          <div className="text-900 text-red-500 font-medium text-xl">{data.logbook.pending} Pending</div>
                      </div>
                      <div className="flex align-items-center justify-content-center bg-orange-100 border-round" style={{ width: "2.5rem", height: "2.5rem" }}>
                          <i className="pi pi-book text-orange-500 text-xl" />
                      </div>
                  </div>
                  <span className="text-sm text-green-500 font-medium">{data.logbook.validated} diterima </span>
                  <span className="text-sm text-500">dalam satu bulan</span>
              </div>
          </div>

          <div className="col-12 md:col-6 lg:col-3">
              <div className="surface-0 shadow-2 p-3 border-1 border-50 border-round">
                  <div className="flex justify-content-between mb-3">
                      <div>
                          <span className="block text-500 font-medium mb-3">Sertifikat</span>
                          <div className="text-900 text-green-500 font-medium text-xl">{data.total_sertifikat_diterbitkan} Sertifikat</div>
                      </div>
                      <div className="flex align-items-center justify-content-center bg-cyan-100 border-round" style={{ width: "2.5rem", height: "2.5rem" }}>
                          <i className="pi pi-book text-cyan-500 text-xl" />
                      </div>
                  </div>
                  <span className="text-500 text-sm">diterbitkan selama ini</span>
              </div>
          </div>

          <div className="col-12 md:col-6 lg:col-3">
              <div className="surface-0 shadow-2 p-3 border-1 border-50 border-round">
                  <div className="flex justify-content-between mb-3">
                      <div>
                          <span className="block text-500 font-medium mb-3">Magang Berjalan</span>
                          <div className="text-900 font-medium text-blue-500 text-xl">{data.status_magang.dalam_magang} Orang</div>
                      </div>
                      <div className="flex align-items-center justify-content-center bg-purple-100 border-round" style={{ width: "2.5rem", height: "2.5rem" }}>
                          <i className="pi pi-chart-line text-purple-500 text-xl" />
                      </div>
                  </div>
                  <span className="text-green-500 text-sm font-medium">{data.status_magang.lulus} lulus</span>
                  <span className="text-500 text-sm"> selama ini</span>
              </div>
          </div>
      </div>
  );
};

export default InfoCard;
