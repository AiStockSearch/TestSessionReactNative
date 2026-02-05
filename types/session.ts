// Типы для сессий и событий

export type EventCategory =
  | 'Navigation'
  | 'UI'
  | 'Network'
  | 'Errors'
  | 'Performance'
  | 'Unknown';

export interface SessionStats {
  jsErrors: number;
  consoleErrors: number;
  failedRequests: number;
  pendingRequests: number;
  p95RequestMs: number;
  rageClicks: number;
  deadClicks: number;
}

export interface SessionFlags {
  corrupted: boolean;
}

export interface SessionListItem {
  id: string;
  startedAt: number;
  durationMs: number;
  entryUrl: string;
  lastRoute: string;
  eventCount: number;
  stats: SessionStats;
  flags: SessionFlags;
}

export interface SessionEvent {
  eventId: string;
  ts: number;
  type: string;
  data: Record<string, unknown>;
  requestId?: string;
}

export interface SessionUser {
  id: string;
  locale: string;
}

export interface SessionDevice {
  ua: string;
  viewport: string;
  os: string;
}

export interface SessionDetail {
  id: string;
  startedAt: number;
  endedAt?: number;
  user: SessionUser;
  device: SessionDevice;
  events: SessionEvent[];
}

export type FilterOption =
  | 'jsErrors'
  | 'failedRequests'
  | 'pendingRequests'
  | 'rageClicks'
  | 'deadClicks'
  | 'corrupted';

export interface FilterOptions {
  jsErrors?: boolean;
  failedRequests?: boolean;
  pendingRequests?: boolean;
  rageClicks?: boolean;
  deadClicks?: boolean;
  corrupted?: boolean;
  routeSearch?: string;
  routeSearchRegex?: boolean;
}

export type SortOption = 'startedAt' | 'severity';

export interface SortOptions {
  field: SortOption;
  direction: 'asc' | 'desc';
}
