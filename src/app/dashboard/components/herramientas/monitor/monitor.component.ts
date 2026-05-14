import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import { Subscription } from 'rxjs';
import { ChartData, ChartOptions } from 'chart.js';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { MonitorSocketService } from '../../../services/monitor-socket.service';
import { SystemMetrics } from '../../../interfaces/system-metrics.interfaces';

type MonitorChartKey = 'cpu' | 'ram' | 'network';

@Component({
  selector: 'app-monitor',
  templateUrl: './monitor.component.html',
  styleUrls: ['./monitor.component.css'],
})
export class MonitorComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('monitorPage') monitorPage?: ElementRef<HTMLElement>;
  @ViewChild('monitorHero') monitorHero?: ElementRef<HTMLElement>;
  @ViewChild('heroContent') heroContent?: ElementRef<HTMLElement>;
  @ViewChild('heroPanel') heroPanel?: ElementRef<HTMLElement>;
  @ViewChild('chartCard') chartCard?: ElementRef<HTMLElement>;
  @ViewChild('visualGrid') visualGrid?: ElementRef<HTMLElement>;

  @ViewChildren('monitorKpi') monitorKpis?: QueryList<ElementRef<HTMLElement>>;
  @ViewChildren('visualCard') visualCards?: QueryList<ElementRef<HTMLElement>>;
  @ViewChildren('interfaceCard') interfaceCards?: QueryList<ElementRef<HTMLElement>>;
  @ViewChildren('secondaryDiskCard') secondaryDiskCards?: QueryList<ElementRef<HTMLElement>>;

  private static readonly CPU_COLOR = '#F2B880';
  private static readonly CPU_BG_COLOR = '#F2B8802E';
  private static readonly CPU_CHIP_BG = '#F2B88024';
  private static readonly CPU_CHIP_BORDER = '#F2B88047';

  private static readonly RAM_COLOR = '#81A4CD';
  private static readonly RAM_BG_COLOR = '#81A4CD2E';
  private static readonly RAM_CHIP_BG = '#81A4CD24';
  private static readonly RAM_CHIP_BORDER = '#81A4CD47';

  private static readonly NETWORK_RX_COLOR = '#7ED957';
  private static readonly NETWORK_RX_BG_COLOR = '#7ED95722';
  private static readonly NETWORK_TX_COLOR = '#D98CFF';
  private static readonly NETWORK_TX_BG_COLOR = '#D98CFF22';
  private static readonly NETWORK_CHIP_BG = '#7ED95724';
  private static readonly NETWORK_CHIP_BORDER = '#7ED95747';

  metrics: SystemMetrics | null = null;
  errorMessage = '';
  activeChart: MonitorChartKey = 'cpu';

  private metricsSub?: Subscription;
  private errorSub?: Subscription;
  private gsapContext?: gsap.Context;

  private readonly maxPoints = 20;

  cpuLabels: string[] = [];
  cpuValues: (number | null)[] = [];

  ramLabels: string[] = [];
  ramValues: (number | null)[] = [];

  networkLabels: string[] = [];
  networkRxValues: (number | null)[] = [];
  networkTxValues: (number | null)[] = [];

  public chartType: 'line' = 'line';

  public cpuChartData: ChartData<'line'> = this.createSingleDatasetChartData(
    this.cpuLabels,
    this.cpuValues,
    'CPU (%)',
    MonitorComponent.CPU_COLOR,
    MonitorComponent.CPU_BG_COLOR,
  );

  public ramChartData: ChartData<'line'> = this.createSingleDatasetChartData(
    this.ramLabels,
    this.ramValues,
    'RAM (%)',
    MonitorComponent.RAM_COLOR,
    MonitorComponent.RAM_BG_COLOR,
  );

  public networkChartData: ChartData<'line'> = this.createNetworkChartData(
    this.networkLabels,
    this.networkRxValues,
    this.networkTxValues,
  );

  styles = getComputedStyle(document.documentElement);

  textColor = this.styles.getPropertyValue('--color-text').trim() || '#ffffff';
  gridColor = this.styles.getPropertyValue('--color-grid').trim() || 'rgba(255,255,255,0.08)';

  public percentChartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    plugins: {
      legend: {
        labels: {
          color: this.textColor,
        },
      },
      tooltip: {
        callbacks: {
          label: (context) => `${context.dataset.label}: ${context.parsed.y?.toFixed(2) ?? 0} %`,
        },
      },
    },
    scales: {
      x: {
        ticks: {
          color: this.textColor,
          callback: (_value, index) => this.getActiveLabels()[index] || '',
        },
        grid: {
          color: this.gridColor,
        },
      },
      y: {
        min: 0,
        max: 100,
        ticks: {
          color: this.textColor,
        },
        grid: {
          color: this.gridColor,
        },
      },
    },
  };

  public networkChartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    plugins: {
      legend: {
        labels: {
          color: this.textColor,
        },
      },
      tooltip: {
        callbacks: {
          label: (context) =>
            `${context.dataset.label}: ${this.formatBytes(context.parsed.y ?? 0)}/s`,
        },
      },
    },
    scales: {
      x: {
        ticks: {
          color: this.textColor,
          callback: (_value, index) => this.getActiveLabels()[index] || '',
        },
        grid: {
          color: this.gridColor,
        },
      },
      y: {
        beginAtZero: true,
        ticks: {
          color: this.textColor,
          callback: (value) => this.formatBytes(Number(value)),
        },
        grid: {
          color: this.gridColor,
        },
      },
    },
  };

  constructor(private monitorSocketService: MonitorSocketService) {}

  ngOnInit(): void {
    this.initializeChartSeries();
    this.monitorSocketService.connect();

    this.metricsSub = this.monitorSocketService.onMetrics().subscribe({
      next: (data) => {
        this.metrics = data;
        this.errorMessage = '';

        const label = this.formatTimeLabel(data.timestamp);

        this.pushPercentChartPoint('cpu', label, data.cpu.usagePercent);
        this.pushPercentChartPoint('ram', label, data.memory.usedPercent);
        this.pushNetworkChartPoint(
          label,
          this.getTotalRxBytesPerSec(data),
          this.getTotalTxBytesPerSec(data),
        );

        requestAnimationFrame(() => {
          ScrollTrigger.refresh();
        });
      },
      error: () => {
        this.errorMessage =
          'No se pudo conectar con el servicio de monitorización.';
      },
    });

    this.errorSub = this.monitorSocketService.onError().subscribe({
      next: (err) => {
        this.errorMessage = err.message;
      },
    });
  }

  ngAfterViewInit(): void {
    gsap.registerPlugin(ScrollTrigger);

    this.gsapContext = gsap.context(() => {
      this.animateHero();
      this.animateKpis();
      this.animateMainChart();
      this.animateVisualCards();
      this.animateDynamicLists();
    }, this.monitorPage?.nativeElement);

    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  }

  ngOnDestroy(): void {
    this.metricsSub?.unsubscribe();
    this.errorSub?.unsubscribe();
    this.monitorSocketService.disconnect();

    this.gsapContext?.revert();
    ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
  }

  private animateHero(): void {
    const content = this.heroContent?.nativeElement;
    const panel = this.heroPanel?.nativeElement;

    if (!content || !panel) return;

    gsap.from(content, {
      opacity: 0,
      x: -120,
      filter: 'blur(14px)',
      duration: 1.1,
      ease: 'power4.out',
    });

    gsap.from(panel, {
      opacity: 0,
      x: 120,
      y: 40,
      scale: 0.96,
      filter: 'blur(16px)',
      duration: 1.15,
      ease: 'power4.out',
      delay: 0.12,
    });
  }

  private animateKpis(): void {
    const cards = this.monitorKpis?.map((item) => item.nativeElement) ?? [];

    if (!cards.length) return;

    gsap.from(cards, {
      opacity: 0,
      y: 70,
      scale: 0.94,
      filter: 'blur(14px)',
      duration: 0.95,
      ease: 'power4.out',
      stagger: 0.08,
      scrollTrigger: {
        trigger: cards[0],
        start: 'top 82%',
        toggleActions: 'play none none reverse',
      },
    });
  }

  private animateMainChart(): void {
    const chart = this.chartCard?.nativeElement;

    if (!chart) return;

    gsap.from(chart, {
      opacity: 0,
      y: 90,
      scale: 0.96,
      filter: 'blur(16px)',
      duration: 1,
      ease: 'power4.out',
      scrollTrigger: {
        trigger: chart,
        start: 'top 78%',
        toggleActions: 'play none none reverse',
      },
    });
  }

  private animateVisualCards(): void {
    const cards = this.visualCards?.map((item) => item.nativeElement) ?? [];

    if (!cards.length) return;

    gsap.from(cards, {
      opacity: 0,
      y: 80,
      scale: 0.96,
      filter: 'blur(14px)',
      duration: 0.95,
      ease: 'power4.out',
      stagger: 0.12,
      scrollTrigger: {
        trigger: cards[0],
        start: 'top 82%',
        toggleActions: 'play none none reverse',
      },
    });
  }

  private animateDynamicLists(): void {
    const disks = this.secondaryDiskCards?.map((item) => item.nativeElement) ?? [];
    const interfaces = this.interfaceCards?.map((item) => item.nativeElement) ?? [];
    const items = [...disks, ...interfaces];

    if (!items.length) return;

    gsap.from(items, {
      opacity: 0,
      y: 28,
      scale: 0.98,
      filter: 'blur(8px)',
      duration: 0.65,
      ease: 'power3.out',
      stagger: 0.045,
      scrollTrigger: {
        trigger: items[0],
        start: 'top 88%',
        toggleActions: 'play none none reverse',
      },
    });
  }

  formatBytes(bytes: number): string {
    if (!bytes) return '0 B';

    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    let value = bytes;
    let unitIndex = 0;

    while (value >= 1024 && unitIndex < units.length - 1) {
      value /= 1024;
      unitIndex++;
    }

    return `${value.toFixed(2)} ${units[unitIndex]}`;
  }

  formatBytesPerSec(bytesPerSec: number): string {
    return `${this.formatBytes(bytesPerSec)}/s`;
  }

  setActiveChart(chart: MonitorChartKey): void {
    this.activeChart = chart;
  }

  get activeChartTitle(): string {
    if (this.activeChart === 'cpu') return 'CPU en tiempo real';
    if (this.activeChart === 'ram') return 'Memoria RAM en tiempo real';
    return 'Red en tiempo real';
  }

  get activeChartData(): ChartData<'line'> {
    if (this.activeChart === 'cpu') return this.cpuChartData;
    if (this.activeChart === 'ram') return this.ramChartData;
    return this.networkChartData;
  }

  get activeChartOptions(): ChartOptions<'line'> {
    return this.activeChart === 'network'
      ? this.networkChartOptions
      : this.percentChartOptions;
  }

  get activeChartCurrentValue(): string {
    if (this.activeChart === 'network') {
      return `RX ${this.formatBytesPerSec(this.getTotalRxBytesPerSec())} · TX ${this.formatBytesPerSec(this.getTotalTxBytesPerSec())}`;
    }

    const values =
      this.activeChart === 'cpu' ? this.cpuValues : this.ramValues;

    const lastValue = [...values].reverse().find((v) => v !== null);
    return lastValue !== undefined && lastValue !== null
      ? `${lastValue.toFixed(2)} %`
      : '--';
  }

  get activeChartColor(): string {
    if (this.activeChart === 'cpu') return MonitorComponent.CPU_COLOR;
    if (this.activeChart === 'ram') return MonitorComponent.RAM_COLOR;
    return MonitorComponent.NETWORK_RX_COLOR;
  }

  get activeChartColorBg(): string {
    if (this.activeChart === 'cpu') return MonitorComponent.CPU_CHIP_BG;
    if (this.activeChart === 'ram') return MonitorComponent.RAM_CHIP_BG;
    return MonitorComponent.NETWORK_CHIP_BG;
  }

  get activeChartColorBorder(): string {
    if (this.activeChart === 'cpu') return MonitorComponent.CPU_CHIP_BORDER;
    if (this.activeChart === 'ram') return MonitorComponent.RAM_CHIP_BORDER;
    return MonitorComponent.NETWORK_CHIP_BORDER;
  }

  get cpuChartColor(): string {
    return MonitorComponent.CPU_COLOR;
  }

  get cpuChartColorBg(): string {
    return MonitorComponent.CPU_CHIP_BG;
  }

  get cpuChartColorBorder(): string {
    return MonitorComponent.CPU_CHIP_BORDER;
  }

  get ramChartColor(): string {
    return MonitorComponent.RAM_COLOR;
  }

  get ramChartColorBg(): string {
    return MonitorComponent.RAM_CHIP_BG;
  }

  get ramChartColorBorder(): string {
    return MonitorComponent.RAM_CHIP_BORDER;
  }

  get networkChartColor(): string {
    return MonitorComponent.NETWORK_RX_COLOR;
  }

  get networkChartColorBg(): string {
    return MonitorComponent.NETWORK_CHIP_BG;
  }

  get networkChartColorBorder(): string {
    return MonitorComponent.NETWORK_CHIP_BORDER;
  }

  get primaryDisk() {
    if (!this.metrics?.disk?.length) return null;

    const rootDisk =
      this.metrics.disk.find((disk: { fs: string }) => {
        const fs = disk.fs.trim().toLowerCase();
        return fs === 'c:' || fs === '/';
      }) ?? null;

    return rootDisk ?? this.metrics.disk[0] ?? null;
  }

  get secondaryDisks() {
    const primary = this.primaryDisk;
    if (!this.metrics?.disk?.length || !primary) return [];

    return this.metrics.disk.filter(
      (disk: { fs: any; size: any; used: any; available: any }) =>
        !(
          disk.fs === primary.fs &&
          disk.size === primary.size &&
          disk.used === primary.used &&
          disk.available === primary.available
        ),
    );
  }

  getTotalRxBytesPerSec(metrics?: SystemMetrics): number {
    const source = metrics ?? this.metrics;
    if (!source?.network?.length) return 0;

    return source.network.reduce(
      (acc: any, net: { rxBytesPerSec: any }) => acc + net.rxBytesPerSec,
      0,
    );
  }

  getTotalTxBytesPerSec(metrics?: SystemMetrics): number {
    const source = metrics ?? this.metrics;
    if (!source?.network?.length) return 0;

    return source.network.reduce(
      (acc: any, net: { txBytesPerSec: any }) => acc + net.txBytesPerSec,
      0,
    );
  }

  getTotalNetworkBytesPerSec(metrics?: SystemMetrics): number {
    return (
      this.getTotalRxBytesPerSec(metrics) + this.getTotalTxBytesPerSec(metrics)
    );
  }

  private initializeChartSeries(): void {
    this.cpuLabels = Array(this.maxPoints).fill('');
    this.cpuValues = Array(this.maxPoints).fill(null);

    this.ramLabels = Array(this.maxPoints).fill('');
    this.ramValues = Array(this.maxPoints).fill(null);

    this.networkLabels = Array(this.maxPoints).fill('');
    this.networkRxValues = Array(this.maxPoints).fill(null);
    this.networkTxValues = Array(this.maxPoints).fill(null);

    this.cpuChartData = this.createSingleDatasetChartData(
      this.cpuLabels,
      this.cpuValues,
      'CPU (%)',
      MonitorComponent.CPU_COLOR,
      MonitorComponent.CPU_BG_COLOR,
    );

    this.ramChartData = this.createSingleDatasetChartData(
      this.ramLabels,
      this.ramValues,
      'RAM (%)',
      MonitorComponent.RAM_COLOR,
      MonitorComponent.RAM_BG_COLOR,
    );

    this.networkChartData = this.createNetworkChartData(
      this.networkLabels,
      this.networkRxValues,
      this.networkTxValues,
    );
  }

  private pushPercentChartPoint(
    chart: 'cpu' | 'ram',
    label: string,
    value: number,
  ): void {
    const labels = chart === 'cpu' ? this.cpuLabels : this.ramLabels;
    const values = chart === 'cpu' ? this.cpuValues : this.ramValues;
    const color =
      chart === 'cpu'
        ? MonitorComponent.CPU_COLOR
        : MonitorComponent.RAM_COLOR;
    const bgColor =
      chart === 'cpu'
        ? MonitorComponent.CPU_BG_COLOR
        : MonitorComponent.RAM_BG_COLOR;
    const datasetLabel = chart === 'cpu' ? 'CPU (%)' : 'RAM (%)';

    labels.shift();
    values.shift();

    labels.push(label);
    values.push(value);

    const chartData = this.createSingleDatasetChartData(
      labels,
      values,
      datasetLabel,
      color,
      bgColor,
    );

    if (chart === 'cpu') {
      this.cpuChartData = chartData;
    } else {
      this.ramChartData = chartData;
    }
  }

  private pushNetworkChartPoint(
    label: string,
    rxValue: number,
    txValue: number,
  ): void {
    this.networkLabels.shift();
    this.networkRxValues.shift();
    this.networkTxValues.shift();

    this.networkLabels.push(label);
    this.networkRxValues.push(rxValue);
    this.networkTxValues.push(txValue);

    this.networkChartData = this.createNetworkChartData(
      this.networkLabels,
      this.networkRxValues,
      this.networkTxValues,
    );
  }

  private createSingleDatasetChartData(
    labels: string[],
    values: (number | null)[],
    label: string,
    color: string,
    backgroundColor: string,
  ): ChartData<'line'> {
    return {
      labels: [...labels],
      datasets: [
        {
          data: [...values],
          label,
          borderColor: color,
          backgroundColor,
          fill: true,
          tension: 0.3,
          pointBackgroundColor: color,
          ...this.buildPointStyle(values, color),
        },
      ],
    };
  }

  private createNetworkChartData(
    labels: string[],
    rxValues: (number | null)[],
    txValues: (number | null)[],
  ): ChartData<'line'> {
    return {
      labels: [...labels],
      datasets: [
        {
          data: [...rxValues],
          label: 'RX',
          borderColor: MonitorComponent.NETWORK_RX_COLOR,
          backgroundColor: MonitorComponent.NETWORK_RX_BG_COLOR,
          fill: false,
          tension: 0.3,
          pointBackgroundColor: MonitorComponent.NETWORK_RX_COLOR,
          ...this.buildPointStyle(
            rxValues,
            MonitorComponent.NETWORK_RX_COLOR,
          ),
        },
        {
          data: [...txValues],
          label: 'TX',
          borderColor: MonitorComponent.NETWORK_TX_COLOR,
          backgroundColor: MonitorComponent.NETWORK_TX_BG_COLOR,
          fill: false,
          tension: 0.3,
          pointBackgroundColor: MonitorComponent.NETWORK_TX_COLOR,
          ...this.buildPointStyle(
            txValues,
            MonitorComponent.NETWORK_TX_COLOR,
          ),
        },
      ],
    };
  }

  private buildPointStyle(
    values: (number | null)[],
    color: string,
  ): {
    pointBorderColor: string[];
    pointRadius: number[];
    pointHoverRadius: number[];
    pointBorderWidth: number[];
  } {
    return {
      pointBorderColor: values.map((_, index) =>
        index === values.length - 1 ? '#FFFFFF' : color,
      ),
      pointRadius: values.map((value, index) =>
        value !== null && index === values.length - 1 ? 5 : 2,
      ),
      pointHoverRadius: values.map((value, index) =>
        value !== null && index === values.length - 1 ? 7 : 4,
      ),
      pointBorderWidth: values.map((value, index) =>
        value !== null && index === values.length - 1 ? 2 : 1,
      ),
    };
  }

  private getActiveLabels(): string[] {
    if (this.activeChart === 'cpu') return this.cpuLabels;
    if (this.activeChart === 'ram') return this.ramLabels;
    return this.networkLabels;
  }

  private formatTimeLabel(timestamp: string): string {
    return new Date(timestamp).toLocaleTimeString();
  }

  getInterfaceRxBytesPerSec(ifaceName: string): number {
    if (!this.metrics?.network?.length) return 0;

    const match = this.metrics.network.find(
      (net: { iface: string }) =>
        net.iface.trim().toLowerCase() === ifaceName.trim().toLowerCase(),
    );

    return match?.rxBytesPerSec ?? 0;
  }

  getInterfaceTxBytesPerSec(ifaceName: string): number {
    if (!this.metrics?.network?.length) return 0;

    const match = this.metrics.network.find(
      (net: { iface: string }) =>
        net.iface.trim().toLowerCase() === ifaceName.trim().toLowerCase(),
    );

    return match?.txBytesPerSec ?? 0;
  }

  isInterfaceActive(ifaceName: string): boolean {
    return (
      this.getInterfaceRxBytesPerSec(ifaceName) > 0 ||
      this.getInterfaceTxBytesPerSec(ifaceName) > 0
    );
  }

  getInterfaceActivityLevel(ifaceName: string): number {
    const rx = this.getInterfaceRxBytesPerSec(ifaceName);
    const tx = this.getInterfaceTxBytesPerSec(ifaceName);

    const total = rx + tx;

    if (total <= 0) return 0;
    if (total < 50 * 1024) return 1;
    if (total < 500 * 1024) return 2;
    return 3;
  }

  getCpuActivityLevel(): number {
    const value = this.metrics?.cpu?.usagePercent ?? 0;

    if (value <= 0) return 0;
    if (value < 40) return 1;
    if (value < 75) return 2;
    return 3;
  }

  getMemoryActivityLevel(): number {
    const value = this.metrics?.memory?.usedPercent ?? 0;

    if (value <= 0) return 0;
    if (value < 50) return 1;
    if (value < 80) return 2;
    return 3;
  }

  getNetworkActivityLevel(): number {
    const total = this.getTotalNetworkBytesPerSec();

    if (total <= 0) return 0;
    if (total < 50 * 1024) return 1;
    if (total < 500 * 1024) return 2;
    return 3;
  }

  getActiveChartActivityLevel(): number {
    if (this.activeChart === 'cpu') {
      return this.getCpuActivityLevel();
    }

    if (this.activeChart === 'ram') {
      return this.getMemoryActivityLevel();
    }

    return this.getNetworkActivityLevel();
  }
}