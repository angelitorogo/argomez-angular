export interface SystemMetrics {
  timestamp: string;
  hostname: string;
  primaryIpAddress: string;
  primaryMacAddress: string;
  platform: string;

  networkInterfaces: {
    iface: string;
    ipAddress: string;
    macAddress: string;
  }[];

  cpu: {
    usagePercent: number;
    cores: number;
    model: string;
    loadAvg1: number;
    loadAvg5: number;
    loadAvg15: number;
  };

  memory: {
    total: number;
    used: number;
    free: number;
    usedPercent: number;
  };

  disk: {
    fs: string;
    size: number;
    used: number;
    available: number;
    usedPercent: number;
  }[];

  network: {
    iface: string;
    rxBytesPerSec: number;
    txBytesPerSec: number;
  }[];
}
