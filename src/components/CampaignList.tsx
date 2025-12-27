import React, { useState } from 'react';
import type { CampaignWithInsights } from '../types/types';
import CampaignDetail from './CampaignDetail.tsx';
import './CampaignList.css';

interface CampaignListProps {
    campaigns: CampaignWithInsights[];
    onLoadInsights: (campaignId: string) => Promise<void>;
}

const CampaignList: React.FC<CampaignListProps> = ({ campaigns, onLoadInsights }) => {
    const [expandedId, setExpandedId] = useState<string | null>(null);

    const handleToggleExpand = async (campaignId: string) => {
        if (expandedId === campaignId) {
            setExpandedId(null);
        } else {
            setExpandedId(campaignId);
            await onLoadInsights(campaignId);
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(amount);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    if (campaigns?.length === 0) {
        return (
            <div className="empty-state">
                <p>No campaigns found matching your filters.</p>
            </div>
        );
    }

    return (
        <div className="campaign-list">
            <div className="campaign-table">
                <div className="campaign-table-header">
                    <div className="campaign-table-cell">Campaign</div>
                    <div className="campaign-table-cell">Status</div>
                    <div className="campaign-table-cell">Platforms</div>
                    <div className="campaign-table-cell">Budget</div>
                    <div className="campaign-table-cell">Daily Budget</div>
                    <div className="campaign-table-cell">Created</div>
                </div>

                {campaigns?.map((campaign) => (
                    <div key={campaign?.id} className="campaign-row-wrapper">
                        <div
                            className="campaign-table-row"
                            onClick={() => handleToggleExpand(campaign?.id)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    handleToggleExpand(campaign?.id);
                                }
                            }}
                        >
                            <div className="campaign-table-cell">
                                <div className="campaign-name">{campaign?.name}</div>
                                <div className="campaign-id">{campaign?.id}</div>
                            </div>
                            <div className="campaign-table-cell">
                                <span className={`badge ${campaign?.status}`}>
                                    {campaign?.status}
                                </span>
                            </div>
                            <div className="campaign-table-cell">
                                <div className="platform-tags">
                                    {campaign?.platforms?.map((platform) => (
                                        <span key={platform} className="platform-tag">
                                            {platform}
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <div className="campaign-table-cell">
                                {formatCurrency(campaign?.budget || 0)}
                            </div>
                            <div className="campaign-table-cell">
                                {formatCurrency(campaign?.daily_budget || 0)}
                            </div>
                            <div className="campaign-table-cell">
                                {formatDate(campaign?.created_at)}
                            </div>
                        </div>

                        {expandedId === campaign?.id && (
                            <div className="campaign-detail-wrapper">
                                <CampaignDetail
                                    campaign={campaign}
                                    insights={campaign?.insights}
                                />
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CampaignList;
