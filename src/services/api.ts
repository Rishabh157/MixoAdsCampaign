// the apu file
import type { Campaign, CampaignsResponse, Insights } from '../types/types';

const BASE_URL = 'https://mixo-fe-backend-task.vercel.app'; // This is going to be inside our .env file based on environment

// Simple error class for API errors
export class APIError extends Error {
    constructor(
        message: string,
        public status?: number
    ) {
        super(message);
        this.name = 'APIError';
    }
}

// helper function to make requests with error handling
async function fetchAPI<T>(endpoint: string): Promise<T> {
    try {
        const response = await fetch(`${BASE_URL}${endpoint}`);

        if (!response.ok) {
            if (response.status === 429) {
                throw new APIError('Rate limit exceeded. Please wait a moment.', 429);
            }
            if (response.status === 502) {
                throw new APIError('Backend server unavailable (502 Bad Gateway)', 502);
            }
            if (response.status === 503) {
                throw new APIError('Service temporarily unavailable (503)', 503);
            }
            if (response.status === 504) {
                throw new APIError('Gateway timeout (504)', 504);
            }
            throw new APIError(`HTTP error! status: ${response.status}`, response.status);
        }

        const data = await response.json();
        return data as T;
    } catch (error) {
        if (error instanceof APIError) {
            throw error;
        }
        throw new APIError('Network error. Please check your connection.');
    }
}

// API service logic function
export const api = {
    // all campaigns
    async fetchCampaigns(): Promise<CampaignsResponse> {
        return fetchAPI<CampaignsResponse>('/campaigns');
    },

    // specific campaign by ID
    async fetchCampaignById(id: string): Promise<Campaign> {
        return fetchAPI<Campaign>(`/campaigns/${id}`);
    },

    // overall insights for all campaigns
    async fetchOverallInsights(): Promise<Insights> {
        const response = await fetchAPI<{ insights: any }>('/campaigns/insights');
        return {
            impressions: response?.insights?.total_impressions || 0,
            clicks: response?.insights?.total_clicks || 0,
            spend: response?.insights?.total_spend || 0,
            conversions: response?.insights?.total_conversions || 0,
            ctr: response?.insights?.avg_ctr || 0,
            cpc: response?.insights?.avg_cpc || 0,
        };
    },

    // Fetch insights for a specific campaign
    async fetchCampaignInsights(id: string): Promise<Insights> {
        const response = await fetchAPI<{ insights: any }>(`/campaigns/${id}/insights`);
        return {
            impressions: response?.insights?.impressions || 0,
            clicks: response?.insights?.clicks || 0,
            spend: response?.insights?.spend || 0,
            conversions: response?.insights?.conversions || 0,
            ctr: response?.insights?.ctr || 0,
            cpc: response?.insights?.cpc || 0,
        };
    },
};
