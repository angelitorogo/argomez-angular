import { Injectable, OnDestroy } from '@angular/core';
import { Observable } from 'rxjs';
import { io, Socket } from 'socket.io-client';
import { environment } from '../../../environments/environment';
import { SystemMetrics } from '../interfaces/system-metrics.interfaces';


@Injectable({
  providedIn: 'root',
})
export class MonitorSocketService implements OnDestroy {
  private socket: Socket | null = null;
  private url_soket: string = environment.SOCKET_SERVER_URL;

  connect(): void {
    if (this.socket?.connected) return;

    this.socket = io(this.url_soket, {
      transports: ['websocket'],
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  onMetrics(): Observable<SystemMetrics> {
    return new Observable<SystemMetrics>((observer) => {
      if (!this.socket) {
        this.connect();
      }

      this.socket?.on('system.metrics', (data: SystemMetrics) => {
        observer.next(data);
      });

      this.socket?.on('connect_error', (error: any) => {
        observer.error(error);
      });

      this.socket?.on('monitor.error', (error: any) => {
        observer.error(error);
      });

      return () => {
        this.socket?.off('system.metrics');
      };
    });
  }

  onError() {
    return new Observable<{ message: string }>((observer) => {
      this.socket?.on('monitor.error', (data) => {
        observer.next(data);
      });

      return () => {
        this.socket?.off('monitor.error');
      };
    });
  }


  ngOnDestroy(): void {
    this.disconnect();
  }
}