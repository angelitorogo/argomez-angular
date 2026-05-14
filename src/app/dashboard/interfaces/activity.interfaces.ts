export type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';
export type LogStatus = 'SUCCESS' | 'FAILURE' | 'PENDING';
export type ActorType = 'USER' | 'SYSTEM' | 'ADMIN' | 'SERVICE' | 'ANONYMOUS';
export type SortOrder = 'asc' | 'desc';

export type LogSortBy =
  | 'createdAt'
  | 'level'
  | 'status'
  | 'service'
  | 'eventName'
  | 'userEmail'
  | 'userRole'
  | 'module'
  | 'appName';

export interface ActivityLog {
  id: string;
  eventName: string;
  action?: string | null;
  message?: string | null;
  level: LogLevel;
  status: LogStatus;
  service: string;
  module?: string | null;
  appName?: string | null;
  environment?: string | null;
  actorType?: ActorType | null;
  userId?: string | null;
  userEmail?: string | null;
  userRole?: string | null;
  entityType?: string | null;
  entityId?: string | null;
  ipAddress?: string | null;
  countryCode?: string | null;
  countryName?: string | null;
  userAgent?: string | null;
  origin?: string | null;
  method?: string | null;
  path?: string | null;
  requestId?: string | null;
  correlationId?: string | null;
  errorCode?: string | null;
  errorStack?: string | null;
  metadata?: Record<string, any> | null;
  createdAt: string;
  updatedAt?: string;
}

export interface ActivityLogsMeta {
  total: number;
  page: number;
  limit: number;
  lastPage: number;
  sortBy: LogSortBy;
  sortOrder: SortOrder;
}

export interface ActivityLogsResponse {
  items: ActivityLog[];
  meta: ActivityLogsMeta;
}

export interface ActivityLogFilters {
  page: number;
  limit: number;
  search: string;
  eventName: string;
  service: string;
  appName: string;
  module: string;
  level: '' | LogLevel;
  status: '' | LogStatus;
  actorType: '' | ActorType;
  userEmail: string;
  userRole: string;
  countryName: string;
  countryCode: string;
  entityType: string;
  entityId: string;
  method: string;
  path: string;
  from: string;
  to: string;
  sortBy: LogSortBy;
  sortOrder: SortOrder;
}