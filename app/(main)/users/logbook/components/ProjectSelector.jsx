"use client";

import React, { useState } from 'react';
import { MultiSelect } from 'primereact/multiselect';
import { Button } from 'primereact/button';
import { Chip } from 'primereact/chip';
import { Card } from 'primereact/card';
import { Divider } from 'primereact/divider';

const ProjectSelector = ({
    value = [],
    options = [],
    onChange,
    availableProjects = [],
    date,
    getProjectOptions
}) => {
    const [showAddMore, setShowAddMore] = useState(false);

    const handleProjectChange = (e) => {
        onChange({
            target: { value: e.value }
        });
    };

    const handleAddMoreProjects = () => {
        setShowAddMore(!showAddMore);
    };

    const removeProject = (projectIdToRemove) => {
        const updatedProjects = value.filter(id => id !== projectIdToRemove);
        onChange({
            target: { value: updatedProjects }
        });
    };

    const availableProjectIds = availableProjects.map(p => p.id);
    const selectedProjects = options.filter(option => value.includes(option.value));
    const hasUnavailableProjects = value.some(id => !availableProjectIds.includes(id));

    return (
        <div className="field col-12">
            <label htmlFor="project_ids">
                Proyek (Opsional)
                {value.length > 0 && (
                    <span className="ml-2 text-sm text-gray-600">
                        ({value.length} dipilih)
                    </span>
                )}
            </label>            {/* Project Selector */}
            <MultiSelect
                id="project_ids"
                value={value}
                options={getProjectOptions()}
                onChange={handleProjectChange}
                placeholder="Pilih Proyek"
                showClear
                display="chip"
                filter
                filterBy="label"
                emptyMessage="Tidak ada proyek tersedia"
                emptyFilterMessage="Tidak ada proyek yang sesuai dengan pencarian"
                showSelectAll={false}
                maxSelectedLabels={3}
                selectedItemsLabel="{0} proyek dipilih"
                className="w-full"
            />

            {/* Project Information - Single Panel */}
            <div className="mt-2">
                {date ? (
                    <small className="p-d-block p-text-secondary">
                        <i className="pi pi-calendar mr-1"></i>
                        {availableProjects.length} proyek tersedia untuk tanggal ini
                        {value.length > 0 && ` • ${value.length} proyek dipilih`}
                        {hasUnavailableProjects && (
                            <span className="text-orange-600 ml-2">
                                <i className="pi pi-exclamation-triangle mr-1"></i>
                                (Beberapa proyek tidak tersedia untuk tanggal ini)
                            </span>
                        )}
                    </small>
                ) : (
                    <small className="p-d-block p-text-secondary">
                        <i className="pi pi-info-circle mr-1"></i>
                        Pilih tanggal terlebih dahulu untuk melihat proyek yang tersedia
                    </small>
                )}
            </div>
        </div>
    );
};

export default ProjectSelector;
