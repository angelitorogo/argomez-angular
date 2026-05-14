export interface CameraUsage {
  activeStreams: number;
  activeSnapshots: number;
  isBusy: boolean;
  busyReason: 'stream' | 'snapshot' | null;
}

export interface CameraItem {
  id: string;
  index: number;
  name: string;
  deviceName: string;
  alternativeName: string | null;
  usage: CameraUsage;
}

export interface CamerasResponse {
  ok: boolean;
  platform: string;
  total: number;
  cameras: CameraItem[];
  message?: string;
}

export interface CameraUser {
  id: string;
  email: string;
  fullname?: string;
  role?: string;
  image?: string;
}

export interface CameraMeResponse {
  ok: boolean;
  user: CameraUser;
}