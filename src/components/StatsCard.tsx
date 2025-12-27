import React from 'react';
import './StatsCard.css';

interface StatsCardProps {
    title: string;
    value: string | number;
    subtitle?: string;
    variant?: 'default' | 'success' | 'warning' | 'danger';
}

const StatsCard: React.FC<StatsCardProps> = ({
    title,
    value,
    subtitle,
    variant = 'default'
}) => {
    return (
        <div className={`stats-card stats-card-${variant}`}>
            <div className="stats-card-title">{title}</div>
            <div className="stats-card-value">{value}</div>
            {subtitle && <div className="stats-card-subtitle">{subtitle}</div>}
        </div>
    );
};

export default StatsCard;
