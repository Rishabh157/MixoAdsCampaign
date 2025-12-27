import React from 'react';
import type { CampaignWithInsights, Insights } from '../types/types';
import './CampaignDetail.css';

interface CampaignDetailProps {
    campaign: CampaignWithInsights;
    insights?: Insights;
}

const CampaignDetail: React.FC<CampaignDetailProps> = ({ campaign, insights }) => {
    console.log('insights', insights)
    console.log('campaign', campaign)
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2,
        }).format(amount);
    };

    const formatNumber = (num: number) => {
        return new Intl.NumberFormat('en-US').format(num);
    };

    const formatPercentage = (num: number) => {
        return `${(num * 100).toFixed(2)}%`;
    };

    if (!insights) {
        return (
            <div className="campaign-detail">
                <div className="loading-container">
                    <div className="spinner"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="campaign-detail">
            <h3 className="campaign-detail-title">Performance Metrics</h3>

            <div className="metrics-grid">
                <div className="metric-card">
                    <div className="metric-label">Impressions</div>
                    <div className="metric-value">{formatNumber(insights?.impressions || 0)}</div>
                </div>

                <div className="metric-card">
                    <div className="metric-label">Clicks</div>
                    <div className="metric-value">{formatNumber(insights?.clicks || 0)}</div>
                </div>

                <div className="metric-card">
                    <div className="metric-label">Spend</div>
                    <div className="metric-value">{formatCurrency(insights?.spend || 0)}</div>
                </div>

                <div className="metric-card">
                    <div className="metric-label">Conversions</div>
                    <div className="metric-value">{formatNumber(insights?.conversions || 0)}</div>
                </div>

                <div className="metric-card">
                    <div className="metric-label">CTR (Click-Through Rate)</div>
                    <div className="metric-value">{formatPercentage(insights?.ctr || 0)}</div>
                </div>

                <div className="metric-card">
                    <div className="metric-label">CPC (Cost Per Click)</div>
                    <div className="metric-value">{formatCurrency(insights?.cpc || 0)}</div>
                </div>

                {/* <div className="metric-card">
                    <div className="metric-label">ROI (Return on Investment)</div>
                    <div className="metric-value">{insights.roi > 0 ? `${insights.roi.toFixed(2)}x` : 'N/A'}</div>
                    <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-tertiary)', marginTop: '4px' }}>
                        Not provided by API
                    </div>
                </div> */}

                <div className="metric-card">
                    <div className="metric-label">Conversion Rate</div>
                    <div className="metric-value">
                        {(insights?.clicks || 0) > 0
                            ? formatPercentage((insights?.conversions || 0) / (insights?.clicks || 1))
                            : '0%'
                        }
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CampaignDetail;
