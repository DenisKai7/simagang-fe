"use client";

import React from 'react';
import Image from 'next/image';

const CertificatePreview = ({ data }) => {
    const formattedDate = new Date(data.date).toLocaleDateString('id-ID', {
        day: 'numeric', month: 'long', year: 'numeric'
    });

    return (
        <div className="bg-white p-4 rounded-2xl shadow-lg">
             <p className="text-center text-gray-500 mb-4 font-medium">Live Preview</p>
            <div className="relative w-full aspect-[1.414/1] overflow-hidden rounded-lg border">
                {/* Latar Belakang */}
                <Image
                    src="/templates/certificate-bg.jpg"
                    alt="Certificate Background"
                    layout="fill"
                    objectFit="cover"
                    priority
                />

                {/* Konten Overlay */}
                <div className="absolute inset-0 flex flex-col items-center text-gray-800 p-[5%]">
                    {/* Logo */}
                    <div className="relative w-[10%] h-[10%]">
                        <Image src="/images/company-logo.png" alt="Company Logo" layout="fill" objectFit="contain" />
                    </div>

                    <p className="text-[2%] mt-[0.5%]">{data.companyName}</p>

                    <p className="text-[1.8%] mt-[2.5%] tracking-wider">SERTIFIKAT PENYELESAIAN</p>
                    <p className="text-[1.5%] mt-[0.5%]">No: {data.certificateNumber}</p>

                    <p className="text-[2.2%] mt-[1.5%]">Diberikan Kepada:</p>
                    <p className="text-[4.5%] font-bold mt-[1%]">{data.name}</p>
                    <p className="text-[1.8%] mt-[1.5%] text-center max-w-[70%]">{data.description}</p>

                    {/* Tanda Tangan & Tanggal */}
                    <div className="absolute bottom-[10%] w-full flex justify-between items-end px-[8%]">
                        <div className="text-center text-[1.8%]">
                            <p>Diterbitkan pada:</p>
                            <p className="font-semibold">{formattedDate}</p>
                        </div>
                        <div className="text-center text-[1.8%]">
                            <p>{data.companyName}</p>
                            <div className="w-full h-[8%]"></div> {/* Spasi untuk TTD */}
                            <div className="border-b border-gray-700 w-full my-[1%]"></div>
                            <p className="font-bold">{data.leaderName}</p>
                            <p>Direktur Utama</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CertificatePreview;
