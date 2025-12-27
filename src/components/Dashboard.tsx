import React, { useState, useEffect, useMemo } from 'react';
import { api, APIError } from '../services/api';
import type {
    Campaign,
    CampaignWithInsights,
    Insights,
    StatusFilter,
    PlatformFilter,
    SortBy
} from '../types/types';
import StatsCard from './StatsCard';
import FilterControls from './FilterControls';
import CampaignList from './CampaignList';
import './Dashboard.css';

const Dashboard: React.FC = () => {
    const [campaigns, setCampaigns] = useState<CampaignWithInsights[]>([]);
    const [overallInsights, setOverallInsights] = useState<Insights | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Filter states
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
    const [platformFilter, setPlatformFilter] = useState<PlatformFilter>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<SortBy>('name');

    // campaigns and overall insights on mount
    useEffect(() => {
        loadData();
    }, []);

    //load data (can be called for retry)
    const loadData = async () => {
        try {
            setLoading(true);
            setError(null);

            const [campaignsData, insightsData] = await Promise.all([
                api.fetchCampaigns(),
                api.fetchOverallInsights(),
            ]);

            setCampaigns(campaignsData?.campaigns || []);
            setOverallInsights(insightsData);
        } catch (err) {
            if (err instanceof APIError) {
                // more_error messages based on status
                if (err.status === 502 || err.status === 503) {
                    setError('The backend server is temporarily unavailable. This is usually temporary - please try again in a moment.');
                } else if (err.status === 429) {
                    setError('Rate limit exceeded (max 10 requests per minute). Please wait a moment before retrying.');
                } else {
                    setError(err.message);
                }
            } else {
                setError('An unexpected error occurred. Please check your internet connection and try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    // retry function
    const handleRetry = () => {
        loadData();
    };

    // insights for a specific campaign
    const loadCampaignInsights = async (campaignId: string) => {
        const campaign = campaigns.find((c) => c.id === campaignId);

        // Don't reload if we already have insights
        if (campaign?.insights) {
            return;
        }

        try {
            const insights = await api.fetchCampaignInsights(campaignId);

            setCampaigns((prevCampaigns) =>
                prevCampaigns.map((c) =>
                    c.id === campaignId ? { ...c, insights } : c
                )
            );
        } catch (err) {
            console.error('Failed to load campaign insights:', err);
        }
    };

    // filter and sort campaigns
    const filteredCampaigns = useMemo(() => {
        let filtered = [...campaigns];

        // status filter
        if (statusFilter !== 'all') {
            filtered = filtered.filter((c) => c.status === statusFilter);
        }

        // platform filter
        if (platformFilter !== 'all') {
            filtered = filtered.filter((c) => c?.platforms?.includes(platformFilter));
        }

        // search filter
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter((c) =>
                c?.name?.toLowerCase()?.includes(query) ||
                c?.id?.toLowerCase()?.includes(query)
            );
        }

        // sort
        filtered.sort((a, b) => {
            switch (sortBy) {
                case 'name':
                    return a?.name?.localeCompare(b?.name || '') || 0;
                case 'budget':
                    return (b?.budget || 0) - (a?.budget || 0);
                case 'created_at':
                    return (new Date(b?.created_at || 0)?.getTime() || 0) - (new Date(a?.created_at || 0)?.getTime() || 0);
                case 'status':
                    return a?.status?.localeCompare(b?.status || '') || 0;
                default:
                    return 0;
            }
        });

        return filtered;
    }, [campaigns, statusFilter, platformFilter, searchQuery, sortBy]);

    // calculate stats
    const stats = useMemo(() => {
        const activeCampaigns = campaigns?.filter((c) => c?.status === 'active')?.length || 0;
        const totalBudget = campaigns?.reduce((sum, c) => sum + (c?.budget || 0), 0) || 0;
        const totalDailyBudget = campaigns?.reduce((sum, c) => sum + (c?.daily_budget || 0), 0) || 0;

        return {
            totalCampaigns: campaigns?.length || 0,
            activeCampaigns,
            totalBudget,
            totalDailyBudget,
        };
    }, [campaigns]);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        })?.format(amount);
    };

    const formatNumber = (num: number) => {
        return new Intl.NumberFormat('en-US')?.format(num);
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p style={{ marginTop: '16px', color: 'var(--text-secondary)' }}>
                    Loading campaigns...
                </p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="error-container">
                <div style={{ maxWidth: '600px', textAlign: 'center' }}>
                    <h2 style={{ fontSize: 'var(--font-size-2xl)', marginBottom: 'var(--spacing-md)' }}>
                        Error Loading Campaigns
                    </h2>
                    <p style={{
                        fontSize: 'var(--font-size-base)',
                        color: 'var(--text-secondary)',
                        marginBottom: 'var(--spacing-md)',
                        lineHeight: '1.6'
                    }}>
                        {error}
                    </p>
                    {error?.includes('502') || error?.includes('503') || error?.includes('temporarily unavailable') ? (
                        <p style={{
                            fontSize: 'var(--font-size-sm)',
                            color: 'var(--text-tertiary)',
                            marginBottom: 'var(--spacing-lg)',
                            fontStyle: 'italic'
                        }}>
                            The backend API is experiencing temporary issues. This is common with serverless deployments and usually resolves within minutes.
                        </p>
                    ) : null}
                    <button
                        className="button primary"
                        onClick={handleRetry}
                        style={{ marginTop: 'var(--spacing-md)', padding: 'var(--spacing-md) var(--spacing-xl)' }}
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    // console.log('overallInsights', overallInsights);
    return (
        <div className="dashboard">
            <header className="dashboard-header">
                <h1>Campaign Monitoring Dashboard</h1>
                <p className="dashboard-subtitle">
                    Monitor and analyze your advertising campaign performance
                </p>
            </header>

            <div className="stats-grid">
                <StatsCard
                    title="Total Campaigns"
                    value={stats?.totalCampaigns || 0}
                    subtitle={`${stats?.activeCampaigns || 0} active`}
                />
                <StatsCard
                    title="Total Budget"
                    value={formatCurrency(stats?.totalBudget || 0)}
                    subtitle="Across all campaigns"
                />
                <StatsCard
                    title="Daily Budget"
                    value={formatCurrency(stats?.totalDailyBudget || 0)}
                    subtitle="Per day"
                />
                {overallInsights && (
                    <>
                        <StatsCard
                            title="Total Impressions"
                            value={formatNumber(overallInsights?.impressions || 0)}
                            subtitle="Overall reach"
                            variant="success"
                        />
                        <StatsCard
                            title="Total Clicks"
                            value={formatNumber(overallInsights?.clicks || 0)}
                            subtitle={`${((overallInsights?.ctr || 0) * 100)?.toFixed(2)}% CTR`}
                        />
                        <StatsCard
                            title="Total Spend"
                            value={formatCurrency(overallInsights?.spend || 0)}
                            subtitle={`${formatCurrency(overallInsights?.cpc || 0)} avg CPC`}
                        />
                        <StatsCard
                            title="Conversions"
                            value={formatNumber(overallInsights?.conversions || 0)}
                            subtitle="Total conversions"
                            variant="success"
                        />
                    </>
                )}
            </div>

            <div className="campaigns-section">
                <h2 className="section-title">
                    Campaigns ({filteredCampaigns?.length || 0})
                </h2>

                <FilterControls
                    statusFilter={statusFilter}
                    platformFilter={platformFilter}
                    searchQuery={searchQuery}
                    sortBy={sortBy}
                    onStatusChange={setStatusFilter}
                    onPlatformChange={setPlatformFilter}
                    onSearchChange={setSearchQuery}
                    onSortChange={setSortBy}
                />

                <CampaignList
                    campaigns={filteredCampaigns}
                    onLoadInsights={loadCampaignInsights}
                />
            </div>
        </div>
    );
};

export default Dashboard;
