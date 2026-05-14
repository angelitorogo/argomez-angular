import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ActivityLog,
  ActivityLogFilters,
  ActivityLogsResponse,
} from '../interfaces/activity.interfaces';

@Injectable({
  providedIn: 'root',
})
export class ActivityService {
  private readonly logsApiUrl = `${environment.API_URL}/logs`;

  constructor(private readonly http: HttpClient) {}

  getLogs(filters: Partial<ActivityLogFilters>): Observable<ActivityLogsResponse> {
    let params = new HttpParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (
        value !== null &&
        value !== undefined &&
        value !== ''
      ) {
        params = params.set(key, String(value));
      }
    });

    return this.http.get<ActivityLogsResponse>(this.logsApiUrl, {
      params,
      withCredentials: true,
    });
  }

  getLogById(id: string): Observable<ActivityLog> {
    return this.http.get<ActivityLog>(`${this.logsApiUrl}/${id}`, {
      withCredentials: true,
    });
  }

  deleteAllLogs(): Observable<{
    ok: boolean;
    deletedCount: number;
    message: string;
  }> {
    return this.http.delete<{
      ok: boolean;
      deletedCount: number;
      message: string;
    }>(`${this.logsApiUrl}`, {
      withCredentials: true,
    });
  }

  deleteLogById(id: string): Observable<{
    ok: boolean;
    message: string;
    deletedId: string;
  }> {
    return this.http.delete<{
      ok: boolean;
      message: string;
      deletedId: string;
    }>(`${this.logsApiUrl}/${id}`, {
      withCredentials: true,
    });
  }

  getAvailableCountries(): Observable<
    { countryCode: string; countryName: string }[]
  > {
    return this.http.get<{ countryCode: string; countryName: string }[]>(
      `${this.logsApiUrl}/countries`,
      {
        withCredentials: true,
      },
    );
  }

  getActivityMap(): Observable<
    {
      countryCode: string;
      countryName: string;
      count: number;
      latitude: number;
      longitude: number;
    }[]
  > {
    return this.http.get<
      {
        countryCode: string;
        countryName: string;
        count: number;
        latitude: number;
        longitude: number;
      }[]
    >(`${this.logsApiUrl}/activity-map`, {
      withCredentials: true,
    });
  }

  
}