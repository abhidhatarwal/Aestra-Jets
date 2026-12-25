export interface AnalyticsSessionRecord {
  source: string;
  device: string;
  campaign?: string;
  entryPath: string;
  pages: string[];
  clicks: string[];
  totalSec: number;
  maxScroll: number;
  lastSeen: string;
}

export interface AnalyticsPageRecord {
  views: number;
  totalSec: number;
  engagements: number;
  scrollSum: number;
  scrollCount: number;
}

export interface DailyAnalyticsBucket {
  date: string;
  pageviews: number;
  sessions: Record<string, AnalyticsSessionRecord>;
  pages: Record<string, AnalyticsPageRecord>;
  sources: Record<string, number>;
  devices: Record<string, number>;
  clicks: Record<string, number>;
  campaigns: Record<string, number>;
}
