import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  CamerasResponse,
  CameraMeResponse,
} from '../interfaces/camera.interface';
import { environment } from '../../../environments/environment';


@Injectable({
  providedIn: 'root',
})
export class CameraService {
  private readonly cameraApiUrl = environment.CAMERA_API_URL;

  constructor(private readonly http: HttpClient) {}

  getMe(): Observable<CameraMeResponse> {
    return this.http.get<CameraMeResponse>(`${this.cameraApiUrl}/cameras/me`, {
      withCredentials: true,
    });
  }

  getCameras(forceRefresh = false): Observable<CamerasResponse> {
    let params = new HttpParams();

    if (forceRefresh) {
      params = params.set('refresh', '1');
    }

    return this.http.get<CamerasResponse>(`${this.cameraApiUrl}/cameras`, {
      withCredentials: true,
      params,
    });
  }

  getSnapshotUrl(cameraId: string): string {
    return `${this.cameraApiUrl}/cameras/${cameraId}/snapshot`;
  }

  getStreamUrl(cameraId: string): string {
    return `${this.cameraApiUrl}/cameras/${cameraId}/stream`;
  }
}