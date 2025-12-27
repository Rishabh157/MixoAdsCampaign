import React from 'react';
import type { StatusFilter, PlatformFilter, SortBy } from '../types/types';
import './FilterControls.css';

interface FilterControlsProps {
    statusFilter: StatusFilter;
    platformFilter: PlatformFilter;
    searchQuery: string;
    sortBy: SortBy;
    onStatusChange: (status: StatusFilter) => void;
    onPlatformChange: (platform: PlatformFilter) => void;
    onSearchChange: (query: string) => void;
    onSortChange: (sort: SortBy) => void;
}

const FilterControls: React.FC<FilterControlsProps> = ({
    statusFilter,
    platformFilter,
    searchQuery,
    sortBy,
    onStatusChange,
    onPlatformChange,
    onSearchChange,
    onSortChange,
}) => {
    return (
        <div className="filter-controls">
            <div className="filter-group">
                <label htmlFor="search">Search</label>
                <input
                    id="search"
                    type="text"
                    className="input"
                    placeholder="Search campaigns..."
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e?.target?.value || '')}
                />
            </div>

            <div className="filter-group">
                <label htmlFor="status">Status</label>
                <select
                    id="status"
                    className="select"
                    value={statusFilter}
                    onChange={(e) => onStatusChange(e?.target?.value as StatusFilter)}
                >
                    <option value="all">All Statuses</option>
                    <option value="active">Active</option>
                    <option value="paused">Paused</option>
                    <option value="completed">Completed</option>
                </select>
            </div>

            <div className="filter-group">
                <label htmlFor="platform">Platform</label>
                <select
                    id="platform"
                    className="select"
                    value={platformFilter}
                    onChange={(e) => onPlatformChange(e?.target?.value as PlatformFilter)}
                >
                    <option value="all">All Platforms</option>
                    <option value="meta">Meta</option>
                    <option value="google">Google</option>
                    <option value="linkedin">LinkedIn</option>
                    <option value="other">Other</option>
                </select>
            </div>

            <div className="filter-group">
                <label htmlFor="sort">Sort By</label>
                <select
                    id="sort"
                    className="select"
                    value={sortBy}
                    onChange={(e) => onSortChange(e?.target?.value as SortBy)}
                >
                    <option value="name">Name</option>
                    <option value="budget">Budget</option>
                    <option value="created_at">Created Date</option>
                    <option value="status">Status</option>
                </select>
            </div>
        </div>
    );
};

export default FilterControls;
