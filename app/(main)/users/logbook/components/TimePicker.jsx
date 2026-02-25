"use client";

import React from 'react';
import { Calendar } from 'primereact/calendar';

const TimePicker = ({ id, value, onChange, label, required = false, placeholder = "Pilih waktu" }) => {
    // Convert string time (HH:MM) to Date object for Calendar component
    const timeStringToDate = (timeString) => {
        if (!timeString) return null;
        
        const [hours, minutes] = timeString.split(':');
        const date = new Date();
        date.setHours(parseInt(hours, 10));
        date.setMinutes(parseInt(minutes, 10));
        date.setSeconds(0);
        date.setMilliseconds(0);
        
        return date;
    };

    // Convert Date object to time string (HH:MM)
    const dateToTimeString = (date) => {
        if (!date) return '';
        
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        
        return `${hours}:${minutes}`;
    };

    const handleTimeChange = (e) => {
        const timeString = dateToTimeString(e.value);
        onChange({
            target: { value: timeString }
        });
    };

    return (
        <>
            <label htmlFor={id}>{label} {required && <span className="text-red-500">*</span>}</label>
            <Calendar
                id={id}
                value={timeStringToDate(value)}
                onChange={handleTimeChange}
                timeOnly
                hourFormat="24"
                placeholder={placeholder}
                showIcon
                icon="pi pi-clock"
                className="w-full"
            />
        </>
    );
};

export default TimePicker;