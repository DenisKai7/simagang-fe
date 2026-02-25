export const dynamic = 'force-dynamic';
import AppConfig from '../../layout/AppConfig';
import ThemeWrapper from './components/ThemeWrapper';
import React from 'react';
import 'primereact/resources/primereact.css';
import 'primeicons/primeicons.css';
import '../../styles/layout/layout.scss';

export const metadata = {
    title: 'Sistem Magang',
    description: 'The ultimate collection of design-agnostic, flexible and accessible React UI Components.'
};

export default function SimpleLayout({ children }) {
    return (
        <React.Fragment>
            <ThemeWrapper>
                {children}
                <AppConfig simple />
            </ThemeWrapper>
        </React.Fragment>
    );
}
