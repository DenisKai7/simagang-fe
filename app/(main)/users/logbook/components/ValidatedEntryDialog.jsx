"use client";

import React from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';

const ValidatedEntryDialog = ({ visible, onHide }) => {
    return (
        <Dialog
            visible={visible}
            style={{ 
                width: '32rem',
                borderRadius: '12px',
                border: 'none',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
            }}
            breakpoints={{ '960px': '75vw', '641px': '90vw' }}
            header={
                <div style={{ 
                    padding: '1.25rem 1.5rem',
                    borderBottom: '1px solid #e2e8f0'
                }}>
                    <div className="flex align-items-center">
                        <div style={{
                            background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
                            width: '2.5rem',
                            height: '2.5rem',
                            borderRadius: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginRight: '0.75rem'
                        }}>
                            <i className="pi pi-shield" style={{ fontSize: '1.25rem', color: 'white' }}></i>
                        </div>
                        <div>
                            <h2 style={{ 
                                fontWeight: '600', 
                                margin: 0, 
                                color: '#1e293b',
                                fontSize: '1.125rem'
                            }}>Aksi Tidak Diizinkan</h2>
                            <p style={{ 
                                margin: 0, 
                                color: '#64748b', 
                                fontSize: '0.875rem',
                                marginTop: '0.25rem'
                            }}>Sistem Validasi Logbook</p>
                        </div>
                    </div>
                </div>
            }
            modal
            footer={
                <div style={{ 
                    padding: '1rem 1.5rem', 
                    borderTop: '1px solid #e2e8f0',
                    display: 'flex',
                    justifyContent: 'flex-end'
                }}>
                    <Button 
                        label="Mengerti" 
                        onClick={onHide} 
                        autoFocus 
                        style={{
                            background: '#3B82F6',
                            border: 'none',
                            borderRadius: '6px',
                            padding: '0.5rem 1.25rem',
                            fontWeight: '500'
                        }}
                    />
                </div>
            }
            onHide={onHide}
            closable={false}
            contentStyle={{ 
                padding: 0
            }}
        >
            <div style={{ padding: '1.5rem' }}>
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center',
                    marginBottom: '1.5rem'
                }}>
                    <div style={{
                        background: '#f1f5f9',
                        borderRadius: '50%',
                        width: '5rem',
                        height: '5rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: '1rem'
                    }}>
                        <i className="pi pi-lock" style={{ fontSize: '2rem', color: '#3B82F6' }}></i>
                    </div>
                    
                    <h3 style={{ 
                        fontWeight: '600', 
                        margin: '0 0 0.5rem 0', 
                        color: '#1e293b',
                        fontSize: '1.25rem'
                    }}>Logbook Terkunci</h3>
                    
                    <p style={{ 
                        color: '#64748b', 
                        margin: 0,
                        lineHeight: '1.5'
                    }}>
                        Entri logbook ini sudah divalidasi oleh sistem admin dan tidak dapat diubah atau dihapus lagi.
                    </p>
                </div>
                
                <div style={{
                    background: '#f8fafc',
                    borderRadius: '8px',
                    padding: '1rem',
                    border: '1px solid #e2e8f0'
                }}>
                    <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        marginBottom: '0.75rem',
                        padding: '0.5rem'
                    }}>
                        <i className="pi pi-check-circle" style={{ 
                            fontSize: '1.25rem', 
                            color: '#10B981',
                            marginRight: '0.75rem'
                        }}></i>
                        <div>
                            <div style={{ fontWeight: '500', color: '#1e293b' }}>Tervalidasi & Terkunci</div>
                            <div style={{ fontSize: '0.875rem', color: '#64748b' }}>Status logbook</div>
                        </div>
                    </div>
                    
                    <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        marginBottom: '0.75rem',
                        padding: '0.5rem'
                    }}>
                        <i className="pi pi-eye" style={{ 
                            fontSize: '1.25rem', 
                            color: '#3B82F6',
                            marginRight: '0.75rem'
                        }}></i>
                        <div>
                            <div style={{ fontWeight: '500', color: '#1e293b' }}>Hanya Lihat</div>
                            <div style={{ fontSize: '0.875rem', color: '#64748b' }}>Akses yang diberikan</div>
                        </div>
                    </div>
                    
                    <div style={{ 
                        display: 'flex', 
                        alignItems: 'center',
                        padding: '0.5rem'
                    }}>
                        <i className="pi pi-shield" style={{ 
                            fontSize: '1.25rem', 
                            color: '#8B5CF6',
                            marginRight: '0.75rem'
                        }}></i>
                        <div>
                            <div style={{ fontWeight: '500', color: '#1e293b' }}>Terverifikasi</div>
                            <div style={{ fontSize: '0.875rem', color: '#64748b' }}>Tingkat keamanan</div>
                        </div>
                    </div>
                </div>
                
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginTop: '1rem',
                    padding: '0.75rem',
                    background: '#10B98110',
                    borderRadius: '6px',
                    border: '1px dashed #10B981'
                }}>
                    <i className="pi pi-verified" style={{ 
                        fontSize: '1rem', 
                        color: '#10B981',
                        marginRight: '0.5rem'
                    }}></i>
                    <span style={{ fontSize: '0.875rem', color: '#065F46', fontWeight: '500' }}>
                        Integritas data terjamin
                    </span>
                </div>
            </div>
        </Dialog>
    );
};

export default ValidatedEntryDialog;