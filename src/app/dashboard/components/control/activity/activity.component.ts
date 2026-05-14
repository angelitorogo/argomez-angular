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
import { ActivityService } from '../../../services/activity.service';
import {
  ActivityLog,
  ActivityLogFilters,
  LogSortBy,
  SortOrder,
} from '../../../interfaces/activity.interfaces';
import { CustomSelectOption } from '../../../../shared/components/custom-select/custom-select.component';
import { Observable } from 'rxjs/internal/Observable';
import { UpdateUserResponse } from '../../../../auth/interfaces/update-user.interface';
import { AuthService } from '../../../../auth/services/auth.service';

import { firstValueFrom } from 'rxjs';
import * as XLSX from 'xlsx';
import { LogsService } from '../../../../shared/services/logs.service';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-activity',
  templateUrl: './activity.component.html',
  styleUrl: './activity.component.css',
})
export class ActivityComponent implements OnInit, AfterViewInit, OnDestroy {
  logs: ActivityLog[] = [];
  selectedLog: ActivityLog | null = null;

  isLoading = false;
  isLoadingDetail = false;
  errorMessage = '';

  @ViewChild('activityRoot', { static: false })
  activityRoot?: ElementRef<HTMLElement>;

  @ViewChild('activityHeader', { static: false })
  activityHeader?: ElementRef<HTMLElement>;

  @ViewChild('filtersPanel', { static: false })
  filtersPanel?: ElementRef<HTMLElement>;

  @ViewChild('logsPanel', { static: false })
  logsPanel?: ElementRef<HTMLElement>;

  @ViewChild('detailPanel', { static: false })
  detailPanel?: ElementRef<HTMLElement>;

  @ViewChild('detailContent', { static: false })
  detailContent?: ElementRef<HTMLElement>;

  @ViewChildren('logRow')
  logRows?: QueryList<ElementRef<HTMLTableRowElement>>;

  private gsapContext?: gsap.Context;
  isMobile = window.matchMedia('(max-width: 720px)').matches;

  readonly levelOptions: CustomSelectOption[] = [
    { label: 'INFO', value: 'INFO' },
    { label: 'WARN', value: 'WARN' },
    { label: 'ERROR', value: 'ERROR' },
    { label: 'DEBUG', value: 'DEBUG' },
  ];

  readonly statusOptions: CustomSelectOption[] = [
    { label: 'SUCCESS', value: 'SUCCESS' },
    { label: 'FAILURE', value: 'FAILURE' },
    { label: 'PENDING', value: 'PENDING' },
  ];

  readonly actorTypeOptions: CustomSelectOption[] = [
    { label: 'USER', value: 'USER' },
    { label: 'SYSTEM', value: 'SYSTEM' },
    { label: 'ADMIN', value: 'ADMIN' },
    { label: 'SERVICE', value: 'SERVICE' },
    { label: 'ANONYMOUS', value: 'ANONYMOUS' },
  ];

  readonly sortByOptions: CustomSelectOption[] = [
    { label: 'Fecha', value: 'createdAt' },
    { label: 'Nivel', value: 'level' },
    { label: 'Estado', value: 'status' },
    { label: 'Servicio', value: 'service' },
    { label: 'Evento', value: 'eventName' },
    { label: 'Email usuario', value: 'userEmail' },
    { label: 'Rol usuario', value: 'userRole' },
    { label: 'Módulo', value: 'module' },
    { label: 'App', value: 'appName' },
  ];

  readonly sortOrderOptions: CustomSelectOption[] = [
    { label: 'Descendente', value: 'desc' },
    { label: 'Ascendente', value: 'asc' },
  ];

  readonly limitOptions: CustomSelectOption[] = [
    { label: '10', value: '10' },
    { label: '20', value: '20' },
    { label: '50', value: '50' },
    { label: '100', value: '100' },
  ];

  filters: ActivityLogFilters = {
    page: 1,
    limit: 20,
    search: '',
    eventName: '',
    service: '',
    appName: '',
    module: '',
    level: '',
    status: '',
    actorType: '',
    userEmail: '',
    userRole: '',
    entityType: '',
    countryCode: '',
    countryName: '',
    entityId: '',
    method: '',
    path: '',
    from: '',
    to: '',
    sortBy: 'createdAt',
    sortOrder: 'desc',
  };

  meta = {
    total: 0,
    page: 1,
    limit: 20,
    lastPage: 1,
    sortBy: 'createdAt' as LogSortBy,
    sortOrder: 'desc' as SortOrder,
  };

  user: UpdateUserResponse | null = null;
  user$: Observable<any>;

  isExporting = false;
  isDeletingAllLogs = false;
  confirmDeleteAllOpen = false;
  deleteAllLogsInProgress = false;

  isMobileFiltersOpen = false;

  confirmDeleteLogOpen = false;
  deleteLogInProgress = false;
  logIdToDelete: string | null = null;

  availableCountries: { countryCode: string; countryName: string }[] = [];
  countryOptions: { label: string; value: string }[] = [];
  selectedCountry = '';

  activityMapData: any[] = [];

  constructor(
    private readonly activityService: ActivityService,
    public authService: AuthService,
    private logsService: LogsService,
    private readonly router: Router,
    private route: ActivatedRoute,
  ) {
    this.user$ = this.authService.user$;
  }

  ngOnInit(): void {
    this.user$.subscribe((user) => {
      this.user = user ?? null;

      if (this.user?.role === 'USER' || this.user?.role === 'USERPRO') {
        this.filters.userEmail = this.user?.email!;
      }
    });

    this.route.queryParams.subscribe((params) => {
      let hasGhostFilters = false;

      if (params['search']) {
        this.filters.search = params['search'];
        hasGhostFilters = true;
      }

      if (params['eventName']) {
        this.filters.eventName = params['eventName'];
        hasGhostFilters = true;
      }

      if (params['ipAddress']) {
        this.filters.search = params['ipAddress'];
        hasGhostFilters = true;
      }

      if (params['path']) {
        this.filters.search = params['path'];
        hasGhostFilters = true;
      }

      if (hasGhostFilters) {
        this.filters.page = 1;

        setTimeout(() => {
          this.applyFilters();
        }, 0);
      }
    });

    this.loadAvailableCountries();
    this.loadLogs();
  }

  ngAfterViewInit(): void {
    requestAnimationFrame(() => {
      this.initActivityAnimations();
    });
  }

  ngOnDestroy(): void {
    this.gsapContext?.revert();
  }

  goToActivityMap(): void {
    this.router.navigate(['/dashboard/activity-map']);
  }

  loadAvailableCountries(): void {
    this.activityService.getAvailableCountries().subscribe({
      next: (countries) => {
        this.availableCountries = countries ?? [];

        this.countryOptions = this.availableCountries.map((item) => ({
          value: item.countryCode,
          label: `${item.countryCode} - ${item.countryName}`,
        }));
      },
      error: (error) => {
        console.error(error);
      },
    });
  }

  onCountryChange(code: string): void {
    this.selectedCountry = code;

    if (!code) {
      this.filters.countryCode = '';
      this.filters.countryName = '';
      return;
    }

    const match = this.availableCountries.find(
      (item) => item.countryCode === code,
    );

    this.filters.countryCode = match?.countryCode ?? '';
    this.filters.countryName = match?.countryName ?? '';
  }

  loadLogs(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.activityService.getLogs(this.filters).subscribe({
      next: (response) => {
        this.logs = response.items ?? [];
        this.meta = response.meta;
        this.isLoading = false;

        if (
          this.selectedLog &&
          !this.logs.some((log) => log.id === this.selectedLog?.id)
        ) {
          this.selectedLog = null;
        }

        requestAnimationFrame(() => {
          this.animateLogRows();
        });
      },
      error: (error) => {
        console.error('Error cargando logs:', error);
        this.errorMessage = 'No se pudieron cargar los logs.';
        this.isLoading = false;
      },
    });
  }

  applyFilters(): void {
    this.filters.page = 1;
    this.loadLogs();
    this.closeMobileFiltersIfNeeded();
    this.pulsePanel(this.logsPanel?.nativeElement);
  }

  resetFilters(): void {
    this.filters = {
      page: 1,
      limit: 20,
      search: '',
      eventName: '',
      service: '',
      appName: '',
      module: '',
      level: '',
      status: '',
      actorType: '',
      userEmail: '',
      userRole: '',
      entityType: '',
      entityId: '',
      countryCode: '',
      countryName: '',
      method: '',
      path: '',
      from: '',
      to: '',
      sortBy: 'createdAt',
      sortOrder: 'desc',
    };

    this.onCountryChange('');
    this.selectedLog = null;

    if (this.user?.role === 'USER' || this.user?.role === 'USERPRO') {
      this.filters.userEmail = this.user?.email!;
    }

    this.loadLogs();
    this.closeMobileFiltersIfNeeded();
    this.pulsePanel(this.filtersPanel?.nativeElement);
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.meta.lastPage || page === this.filters.page) {
      return;
    }

    this.filters.page = page;
    this.loadLogs();
  }

  changeLimit(limit: number): void {
    this.filters.limit = Number(limit);
    this.filters.page = 1;
    this.loadLogs();
  }

  selectLog(log: ActivityLog): void {
    this.selectedLog = log;
    this.isLoadingDetail = true;

    this.activityService.getLogById(log.id).subscribe({
      next: (response) => {
        this.selectedLog = response;
        this.isLoadingDetail = false;

        requestAnimationFrame(() => {
          this.animateDetailContent();
        });
      },
      error: (error) => {
        console.error('Error cargando detalle del log:', error);
        this.isLoadingDetail = false;
      },
    });
  }

  get pages(): (number | string)[] {
    const totalPages = this.meta.lastPage || 1;
    const current = this.filters.page;

    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const pages: (number | string)[] = [];
    pages.push(1);

    if (current > 3) {
      pages.push('...');
    }

    const start = Math.max(2, current - 1);
    const end = Math.min(totalPages - 1, current + 1);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    if (current < totalPages - 2) {
      pages.push('...');
    }

    pages.push(totalPages);

    return pages;
  }

  formatDate(value?: string | null): string {
    if (!value) return '-';

    try {
      return new Date(value).toLocaleString();
    } catch {
      return value;
    }
  }

  prettyJson(value: unknown): string {
    if (!value) return '';

    try {
      return JSON.stringify(value, null, 2);
    } catch {
      return String(value);
    }
  }

  trackByLogId(_index: number, log: ActivityLog): string {
    return log.id;
  }

  async exportLogsToExcel(): Promise<void> {
    try {
      this.isExporting = true;
      this.errorMessage = '';

      const allLogs = await this.fetchAllLogsForExport();

      if (!allLogs.length) {
        this.errorMessage = 'No hay logs para exportar con los filtros actuales.';
        return;
      }

      const rows = allLogs.map((log) => ({
        Fecha: this.formatDate(log.createdAt),
        País: log.countryName || '',
        'Código país': log.countryCode || '',
        Nivel: log.level || '',
        Estado: log.status || '',
        Servicio: log.service || '',
        Módulo: log.module || '',
        Evento: log.eventName || '',
        Mensaje: log.message || '',
        Actor: log.actorType || '',
        Email: log.userEmail || '',
        Rol: log.userRole || '',
        Método: log.method || '',
        Path: log.path || '',
        'Entity Type': log.entityType || '',
        'Entity Id': log.entityId || '',
        IP: log.ipAddress || '',
        Origin: log.origin || '',
        'Request ID': log.requestId || '',
        'Correlation ID': log.correlationId || '',
        'Error Code': log.errorCode || '',
        'Error Stack': log.errorStack || '',
        Metadata: log.metadata ? this.prettyJson(log.metadata) : '',
      }));

      const worksheet = XLSX.utils.json_to_sheet(rows);

      worksheet['!cols'] = [
        { wch: 20 },
        { wch: 18 },
        { wch: 12 },
        { wch: 10 },
        { wch: 12 },
        { wch: 18 },
        { wch: 18 },
        { wch: 34 },
        { wch: 40 },
        { wch: 14 },
        { wch: 28 },
        { wch: 14 },
        { wch: 12 },
        { wch: 42 },
        { wch: 18 },
        { wch: 24 },
        { wch: 18 },
        { wch: 28 },
        { wch: 24 },
        { wch: 24 },
        { wch: 18 },
        { wch: 60 },
        { wch: 60 },
      ];

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Logs');

      const now = new Date();
      const fileDate = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, '0'),
        String(now.getDate()).padStart(2, '0'),
        '_',
        String(now.getHours()).padStart(2, '0'),
        String(now.getMinutes()).padStart(2, '0'),
      ].join('');

      XLSX.writeFile(workbook, `logs_${fileDate}.xlsx`);
    } catch (error) {
      console.error('Error exportando logs a Excel:', error);
      this.errorMessage = 'No se pudieron exportar los logs.';
    } finally {
      this.isExporting = false;
    }
  }

  private async fetchAllLogsForExport(): Promise<ActivityLog[]> {
    const exportLimit = 200;
    let currentPage = 1;
    let lastPage = 1;
    const results: ActivityLog[] = [];

    do {
      const response = await firstValueFrom(
        this.activityService.getLogs({
          ...this.filters,
          page: currentPage,
          limit: exportLimit,
        }),
      );

      results.push(...(response.items ?? []));
      lastPage = response.meta?.lastPage ?? 1;
      currentPage++;
    } while (currentPage <= lastPage);

    return results;
  }

  deleteAllLogs(): void {
    this.isDeletingAllLogs = true;
    this.errorMessage = '';

    this.activityService.deleteAllLogs().subscribe({
      next: () => {
        this.selectedLog = null;
        this.filters.page = 1;
        this.loadLogs();
        this.isDeletingAllLogs = false;
      },
      error: (error) => {
        console.error('Error eliminando todos los logs:', error);
        this.errorMessage = 'No se pudieron eliminar todos los logs.';
        this.isDeletingAllLogs = false;
      },
    });
  }

  openDeleteAllLogsModal(): void {
    this.confirmDeleteAllOpen = true;
  }

  cancelDeleteAllLogs(): void {
    if (this.deleteAllLogsInProgress) return;
    this.confirmDeleteAllOpen = false;
  }

  confirmDeleteAllLogs(): void {
    if (this.deleteAllLogsInProgress) return;
    this.deleteAllLogsInProgress = true;
    this.errorMessage = '';

    this.activityService.deleteAllLogs().subscribe({
      next: () => {
        this.selectedLog = null;
        this.filters.page = 1;
        this.confirmDeleteAllOpen = false;
        this.deleteAllLogsInProgress = false;

        this.errorMessage = 'Todos los logs han sido eliminados correctamente.';

        this.logsService.logEvent(`frontend.activity.delete-logs`, 'logs-ms', {
          module: 'dashboard',
          message: `El administrador ha limpiado todos los logs.`,
          entityType: 'logs-ms',
          entityId: this.user?.id,
          metadata: {
            source: `frontend.activity.delete-logs`,
          },
        });

        setTimeout(() => {
          this.loadLogs();
        }, 500);
      },
      error: (error) => {
        console.error('Error eliminando todos los logs:', error);
        this.errorMessage = 'No se pudieron eliminar todos los logs.';
        this.deleteAllLogsInProgress = false;
        this.confirmDeleteAllOpen = false;
      },
    });
  }

  toggleMobileFilters(): void {
    this.isMobileFiltersOpen = !this.isMobileFiltersOpen;
  }

  closeMobileFiltersIfNeeded(): void {
    if (window.innerWidth <= 768) {
      this.isMobileFiltersOpen = false;
    }
  }

  get activeFiltersCount(): number {
    let count = 0;

    if (this.filters.search) count++;
    if (this.filters.eventName) count++;
    if (this.filters.service) count++;
    if (this.filters.module) count++;
    if (this.filters.level) count++;
    if (this.filters.status) count++;
    if (this.filters.countryName) count++;
    if (this.filters.countryCode) count++;
    if (this.filters.userEmail) count++;
    if (this.filters.from) count++;
    if (this.filters.to) count++;

    if (this.filters.sortBy !== 'createdAt') count++;
    if (this.filters.sortOrder !== 'desc') count++;
    if (this.filters.limit !== 20) count++;

    return count;
  }

  openDeleteLogModal(log: ActivityLog, event?: MouseEvent): void {
    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }

    this.logIdToDelete = log.id;
    this.confirmDeleteLogOpen = true;
  }

  cancelDeleteLog(): void {
    if (this.deleteLogInProgress) return;

    this.confirmDeleteLogOpen = false;
    this.logIdToDelete = null;
  }

  confirmDeleteLog(): void {
    if (!this.logIdToDelete || this.deleteLogInProgress) return;

    this.deleteLogInProgress = true;
    this.errorMessage = '';

    this.activityService.deleteLogById(this.logIdToDelete).subscribe({
      next: () => {
        const deletedId = this.logIdToDelete;

        this.logs = this.logs.filter((log) => log.id !== deletedId);

        if (this.selectedLog?.id === deletedId) {
          this.selectedLog = null;
        }

        this.confirmDeleteLogOpen = false;
        this.deleteLogInProgress = false;
        this.logIdToDelete = null;

        this.loadLogs();
      },
      error: (error) => {
        console.error('Error eliminando log:', error);
        this.errorMessage = 'No se pudo eliminar el log.';
        this.deleteLogInProgress = false;
        this.confirmDeleteLogOpen = false;
        this.logIdToDelete = null;
      },
    });
  }

  getFlagUrl(countryCode?: string | null): string | null {
    if (!countryCode) return null;

    const normalized = countryCode.trim().toLowerCase();

    if (normalized === 'local') {
      return null;
    }

    if (!/^[a-z]{2}$/.test(normalized)) {
      return null;
    }

    return `https://flagcdn.com/24x18/${normalized}.png`;
  }

  getCountryDisplay(
    countryCode?: string | null,
    countryName?: string | null,
  ): string {
    if (countryCode === 'LOCAL') {
      return 'Red local';
    }

    return countryName || countryCode || '-';
  }

  goToControlCenter(): void {
    this.router.navigate(['/dashboard/control-center']);
  }

  private initActivityAnimations(): void {
    const root = this.activityRoot?.nativeElement;
    if (!root) return;

    this.gsapContext = gsap.context(() => {
      this.animateHero();
      this.animateFilters();
      this.animatePanels();
      this.animateBackground();
      this.animateFloatingOrbs();
      this.animateLogRows();
    }, root);
  }

  private animateHero(): void {
    const header = this.activityHeader?.nativeElement;
    if (!header) return;

    const kicker = header.querySelector('.activity-kicker');
    const title = header.querySelector('.activity-title');
    const subtitle = header.querySelector('.activity-subtitle');
    const metrics = header.querySelectorAll('.activity-metrics span');
    const actions = header.querySelectorAll('.activity-header-actions .btn');

    gsap.set([kicker, title, subtitle], {
      opacity: 0,
      y: 36,
      filter: 'blur(10px)',
    });

    gsap.set(metrics, {
      opacity: 0,
      y: 24,
      scale: 0.94,
      filter: 'blur(8px)',
    });

    gsap.set(actions, {
      opacity: 0,
      y: 22,
      scale: 0.94,
    });

    gsap
      .timeline({
        defaults: {
          ease: 'power3.out',
        },
      })
      .to(kicker, {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.7,
      })
      .to(
        title,
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 0.9,
        },
        '-=0.42',
      )
      .to(
        subtitle,
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 0.7,
        },
        '-=0.45',
      )
      .to(
        metrics,
        {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: 'blur(0px)',
          duration: 0.65,
          stagger: 0.08,
        },
        '-=0.35',
      )
      .to(
        actions,
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.48,
          stagger: 0.035,
        },
        '-=0.35',
      );
  }

  private animateFilters(): void {
    const filtersPanel = this.filtersPanel?.nativeElement;
    if (!filtersPanel) return;

    const fields = filtersPanel.querySelectorAll('.field');

    if (!fields.length) return;

    gsap.set(fields, {
      opacity: 0,
      y: 24,
      scale: 0.97,
      filter: 'blur(8px)',
    });

    gsap.to(fields, {
      opacity: 1,
      y: 0,
      scale: 1,
      filter: 'blur(0px)',
      duration: 0.75,
      stagger: 0.035,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: filtersPanel,
        start: 'top 88%',
        once: true,
      },
    });
  }

  private animatePanels(): void {
    const panels = [
      this.filtersPanel?.nativeElement?.closest('.activity-filters-section'),
      this.logsPanel?.nativeElement,
      this.detailPanel?.nativeElement,
    ].filter(Boolean) as HTMLElement[];

    if (!panels.length) return;

    gsap.fromTo(
      panels,
      {
        opacity: 0,
        y: 42,
        scale: 0.975,
        filter: 'blur(12px)',
      },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        filter: 'blur(0px)',
        duration: 0.75,
        ease: 'power3.out',
        stagger: 0.08,
        scrollTrigger: {
          trigger: panels[0],
          start: 'top 88%',
          once: true,
        },
        clearProps: 'transform,opacity,filter',
      },
    );
  }

  private animateBackground(): void {
    const root = this.activityRoot?.nativeElement;
    if (!root) return;

    gsap.to(root, {
      '--activity-glow-y': '78%',
      ease: 'none',
      scrollTrigger: {
        trigger: root,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
      },
    });
  }

  private animateFloatingOrbs(): void {
    const root = this.activityRoot?.nativeElement;
    if (!root) return;

    const orbs = Array.from(
      root.querySelectorAll<HTMLElement>('.activity-bg__orb'),
    );

    if (!orbs.length) return;

    orbs.forEach((orb, index) => {
      gsap.to(orb, {
        x: index % 2 === 0 ? 34 : -34,
        y: index % 2 === 0 ? -22 : 22,
        scale: index === 1 ? 1.08 : 1.04,
        duration: 7 + index,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      });
    });
  }

  private animateLogRows(): void {
    const rows = this.logRows?.map((item) => item.nativeElement) ?? [];
    if (!rows.length) return;

    gsap.killTweensOf(rows);

    gsap.fromTo(
      rows,
      {
        opacity: 0,
        x: -26,
        filter: 'blur(8px)',
      },
      {
        opacity: 1,
        x: 0,
        filter: 'blur(0px)',
        duration: 0.58,
        stagger: 0.025,
        ease: 'power3.out',
      },
    );
  }

  private animateDetailContent(): void {
    const detailContent = this.detailContent?.nativeElement;
    const detailPanel = this.detailPanel?.nativeElement;

    if (!detailContent) return;

    this.pulsePanel(detailPanel);

    const blocks = detailContent.querySelectorAll(
      '.detail-grid > div, .detail-block',
    );

    if (!blocks.length) return;

    gsap.killTweensOf(blocks);

    gsap.fromTo(
      blocks,
      {
        opacity: 0,
        y: 22,
        filter: 'blur(8px)',
      },
      {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.52,
        stagger: 0.025,
        ease: 'power3.out',
      },
    );
  }

  private pulsePanel(panel?: HTMLElement): void {
    if (!panel) return;

    gsap.fromTo(
      panel,
      {
        boxShadow:
          '0 0 0 rgba(109,255,159,0), 0 30px 90px rgba(0,0,0,0.42)',
      },
      {
        boxShadow:
          '0 0 48px rgba(109,255,159,0.22), 0 34px 110px rgba(0,0,0,0.58)',
        duration: 0.28,
        yoyo: true,
        repeat: 1,
        ease: 'power2.out',
      },
    );
  }
}