// Campaign types
export interface Campaign {
    id: string;
    name: string;
    brand_id: string;
    status: 'active' | 'paused' | 'completed';
    budget: number;
    daily_budget: number;
    platforms: Platform[];
    created_at: string;
}

export type Platform = 'meta' | 'google' | 'linkedin' | 'other';

export interface Insights {
    impressions: number;
    clicks: number;
    spend: number;
    conversions: number;
    ctr: number;
    cpc: number;
}

export interface CampaignsResponse {
    campaigns: Campaign[];
    total: number;
}

export interface CampaignWithInsights extends Campaign {
    insights?: Insights;
}

// Filter
export type StatusFilter = 'all' | 'active' | 'paused' | 'completed';
export type PlatformFilter = 'all' | Platform;
export type SortBy = 'name' | 'budget' | 'created_at' | 'status';
export type SortOrder = 'asc' | 'desc';
