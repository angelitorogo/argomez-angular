import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ControlCenterSummary {
  servicesOnline: number;
  servicesTotal: number;
  logsToday: number;
  errorsToday: number;
  uniqueIpsToday: number;
  uniqueCountriesToday: number;
  openAlerts: number;
}

export interface ControlCenterServiceItem {
  name: string;
  label: string;
  status: 'online' | 'offline' | 'degraded' | string;
  source?: string;
  checkedAt?: string;
  lastCheckAt?: string;
  latencyMs?: number | null;
  error?: string;
}

export interface ControlCenterRecentActivityItem {
  id: string;
  eventName: string;
  message?: string | null;
  level: string;
  status: string;
  service: string;
  createdAt: string;
  userEmail?: string | null;
  countryCode?: string | null;
  countryName?: string | null;
}

export interface ControlCenterGeoCountryItem {
  countryCode: string;
  countryName: string;
  count: number;
}

export interface ControlCenterGeoIpItem {
  ipAddress: string;
  count: number;
}

export interface ControlCenterOverviewResponse {
  summary: ControlCenterSummary;
  services: ControlCenterServiceItem[];
  recentActivity: ControlCenterRecentActivityItem[];
  alerts: any[];
  geo: {
    topCountries: ControlCenterGeoCountryItem[];
    topIps: ControlCenterGeoIpItem[];
  };
}

export interface GhostModeSummary {
  suspiciousEventsToday: number;
  failedLoginsToday: number;
  suspiciousIps: number;
  newCountries: number;
}

export interface GhostModeDetection {
  type: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' | string;
  riskScore: number;
  title: string;
  message: string;
  ipAddress?: string | null;
  countryCode?: string | null;
  countryName?: string | null;
  count: number;
  lastSeenAt?: string | null;
  metadata?: Record<string, any>;
}

export interface GhostModeIpItem {
  ipAddress: string;
  count: number;
}

export interface GhostModeCountryItem {
  countryCode?: string | null;
  countryName?: string | null;
  count: number;
}

export interface GhostModeResponse {
  summary: GhostModeSummary;
  detections: GhostModeDetection[];
  topSuspiciousIps: GhostModeIpItem[];
  topSuspiciousCountries: GhostModeCountryItem[];
  logsServiceUnavailable?: boolean;
  logsServiceError?: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class ControlCenterService {
  private readonly apiUrl = `${environment.API_URL}/control-center`;

  constructor(private readonly http: HttpClient) {}

  getOverview(): Observable<ControlCenterOverviewResponse> {
    return this.http.get<ControlCenterOverviewResponse>(
      `${this.apiUrl}/overview`,
      {
        withCredentials: true,
      },
    );
  }

  getHealth(): Observable<ControlCenterServiceItem[]> {
    return this.http.get<ControlCenterServiceItem[]>(
      `${this.apiUrl}/get-health`,
      {
        withCredentials: true,
      },
    );
  }

  getGhostMode(range = 'today'): Observable<GhostModeResponse> {
    return this.http.get<GhostModeResponse>(
      `${this.apiUrl}/ghost-mode?range=${range}`,
      {
        withCredentials: true,
      },
    );
  }
}