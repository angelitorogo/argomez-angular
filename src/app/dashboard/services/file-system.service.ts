import { Injectable } from '@angular/core';
import { HttpClient, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  CreateFolderResponse,
  DeleteFileResponse,
  FileSystemResponse,
} from '../interfaces/file-system.interface';

@Injectable({
  providedIn: 'root',
})
export class FileSystemService {
  apiUrl = environment.API_URL;

  constructor(private readonly http: HttpClient) {}

  list(path: string = ''): Observable<FileSystemResponse> {
    return this.http.get<FileSystemResponse>(`${this.apiUrl}/fs/list`, {
      params: { path },
      withCredentials: true,
    });
  }

  createFolder(
    path: string = '',
    name: string,
  ): Observable<CreateFolderResponse> {
    return this.http.post<CreateFolderResponse>(
      `${this.apiUrl}/fs/folder`,
      { path, name },
      {
        withCredentials: true,
      },
    );
  }

  deleteFile(path: string): Observable<DeleteFileResponse> {
    return this.http.delete<DeleteFileResponse>(`${this.apiUrl}/fs/file`, {
      body: { path },
      withCredentials: true,
    });
  }

  getDownloadUrl(path: string): string {
    return `${this.apiUrl}/fs/download?path=${encodeURIComponent(path)}`;
  }

  getImageViewUrl(path: string): string {
    return `${this.apiUrl}/fs/view?path=${encodeURIComponent(path)}`;
  }

  getVideoUrl(path: string): string {
    return `${this.apiUrl}/fs/video?path=${encodeURIComponent(path)}`;
  }

  getTextPreview(path: string): Observable<string> {
    return this.http.get(`${this.apiUrl}/fs/view`, {
      params: { path },
      responseType: 'text',
      withCredentials: true,
    });
  }

  getPdfPreviewBlob(path: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/fs/view`, {
      params: { path },
      responseType: 'blob',
      withCredentials: true,
    });
  }

  uploadFile(path: string = '', file: File): Observable<HttpEvent<any>> {
    const formData = new FormData();
    formData.append('file', file);

    const options: {
      reportProgress: true;
      observe: 'events';
      withCredentials: true;
      params?: { path: string };
    } = {
      reportProgress: true,
      observe: 'events',
      withCredentials: true,
    };

    if (path.trim()) {
      options.params = { path };
    }

    return this.http.post(`${this.apiUrl}/fs/upload`, formData, options);
  }
}