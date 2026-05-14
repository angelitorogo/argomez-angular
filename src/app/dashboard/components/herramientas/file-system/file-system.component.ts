import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  OnInit,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { HttpEvent, HttpEventType } from '@angular/common/http';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import {
  FileSystemItem,
  FileSystemResponse,
} from '../../../interfaces/file-system.interface';
import { FileSystemService } from '../../../services/file-system.service';
import { AppModalMode } from '../../modal/modal/modal.component';

type PreviewType = 'image' | 'text' | 'pdf' | 'video' | null;

@Component({
  selector: 'app-file-system',
  templateUrl: './file-system.component.html',
  styleUrl: './file-system.component.css',
})
export class FileSystemComponent implements OnInit, AfterViewInit, OnDestroy {
  data: FileSystemResponse | null = null;
  loading = false;
  errorMessage = '';
  authorize: boolean = true;

  selectedItem: FileSystemItem | null = null;
  previewType: PreviewType = null;

  previewUrl = '';
  safePreviewUrl: SafeResourceUrl | null = null;
  previewText = '';
  previewLoading = false;

  previewFiles: FileSystemItem[] = [];
  currentPreviewIndex = -1;

  private objectUrl: string | null = null;
  uploadProgress = 0;
  uploading = false;

  @ViewChild('fsPage') fsPage?: ElementRef<HTMLElement>;
  @ViewChild('heroContent') heroContent?: ElementRef<HTMLElement>;
  @ViewChild('heroPanel') heroPanel?: ElementRef<HTMLElement>;
  @ViewChild('fileInput') fileInput?: ElementRef<HTMLInputElement>;
  @ViewChild('tableWrapper') tableWrapper?: ElementRef<HTMLDivElement>;

  @ViewChildren('fsPanel') fsPanels?: QueryList<ElementRef<HTMLElement>>;
  @ViewChildren('fsRow') fsRows?: QueryList<ElementRef<HTMLElement>>;
  @ViewChildren('breadcrumbBtn') breadcrumbButtons?: QueryList<ElementRef<HTMLElement>>;

  modalVisible = false;
  modalMode: AppModalMode = 'info';
  modalTitle = '';
  modalMessage = '';
  modalConfirmText = 'Aceptar';
  modalCancelText = 'Cancelar';
  modalPlaceholder = '';
  modalInputValue = '';
  modalLoading = false;

  private pendingDeleteItem: FileSystemItem | null = null;
  private gsapContext?: gsap.Context;

  openActionsPath: string | null = null;

  constructor(
    private readonly fileSystemService: FileSystemService,
    private readonly sanitizer: DomSanitizer,
  ) {}

  ngOnInit(): void {
    this.loadDirectory('');
  }

  ngAfterViewInit(): void {
    gsap.registerPlugin(ScrollTrigger);

    this.gsapContext = gsap.context(() => {
      this.animateHero();
      this.animatePanels();
      this.animateBreadcrumbs();
      this.animateRows();
    }, this.fsPage?.nativeElement);

    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  }

  ngOnDestroy(): void {
    this.revokeObjectUrl();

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

  private animatePanels(): void {
    const panels = this.fsPanels?.map((item) => item.nativeElement) ?? [];

    if (!panels.length) return;

    panels.forEach((panel) => {
      gsap.fromTo(
        panel,
        {
          opacity: 0,
          y: 80,
          scale: 0.96,
          filter: 'blur(14px)',
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: 'blur(0px)',
          duration: 0.95,
          ease: 'power4.out',
          clearProps: 'transform,filter,opacity',
          scrollTrigger: {
            trigger: panel,
            start: 'top 86%',
            toggleActions: 'play none none none',
            once: true,
          },
        },
      );
    });
  }

  private animateBreadcrumbs(): void {
    const buttons =
      this.breadcrumbButtons?.map((item) => item.nativeElement) ?? [];

    if (!buttons.length) return;

    gsap.fromTo(
      buttons,
      {
        opacity: 0,
        y: 18,
        filter: 'blur(8px)',
      },
      {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.55,
        ease: 'power3.out',
        stagger: 0.04,
        clearProps: 'transform,filter,opacity',
      },
    );
  }

  private animateRows(): void {
    const rows = this.fsRows?.map((item) => item.nativeElement) ?? [];

    if (!rows.length) return;

    gsap.fromTo(
      rows,
      {
        opacity: 0,
        y: 22,
        filter: 'blur(8px)',
      },
      {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.55,
        ease: 'power3.out',
        stagger: 0.025,
        clearProps: 'transform,filter,opacity',
      },
    );
  }

  loadDirectory(path: string): void {
    this.loading = true;
    this.errorMessage = '';
    this.closeActionsMenu();
    this.closePreview();

    this.fileSystemService.list(path).subscribe({
      next: (response) => {
        this.data = response;
        this.buildPreviewFiles();
        this.currentPreviewIndex = -1;
        this.loading = false;

        requestAnimationFrame(() => {
          this.animateBreadcrumbs();
          this.animateRows();
          ScrollTrigger.refresh();
        });
      },
      error: (error) => {
        this.errorMessage = error.error.message;
        this.loading = false;
        this.authorize = false;
      },
    });
  }

  private buildPreviewFiles(): void {
    this.previewFiles =
      this.data?.items.filter(
        (item) =>
          !item.isDirectory &&
          (this.isImage(item) ||
            this.isPdf(item) ||
            this.isText(item) ||
            this.isVideo(item)),
      ) ?? [];
  }

  toggleActionsMenu(path: string, event?: MouseEvent): void {
    event?.stopPropagation();
    this.openActionsPath = this.openActionsPath === path ? null : path;
  }

  closeActionsMenu(): void {
    this.openActionsPath = null;
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    this.closeActionsMenu();
  }

  @HostListener('document:keydown.arrowleft')
  onArrowLeft(): void {
    if (this.selectedItem && !this.modalVisible) {
      this.openPreviousPreview();
    }
  }

  @HostListener('document:keydown.arrowright')
  onArrowRight(): void {
    if (this.selectedItem && !this.modalVisible) {
      this.openNextPreview();
    }
  }

  refreshCurrentDirectory(): void {
    this.loadDirectory(this.data?.currentPath ?? '');
  }

  openUploadDialog(): void {
    this.fileInput?.nativeElement.click();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) return;

    this.uploading = true;
    this.uploadProgress = 0;
    this.errorMessage = '';
    this.closePreview();

    this.fileSystemService
      .uploadFile(this.data?.currentPath ?? '', file)
      .subscribe({
        next: (httpEvent: HttpEvent<any>) => {
          if (
            httpEvent.type === HttpEventType.UploadProgress &&
            httpEvent.total
          ) {
            this.uploadProgress = Math.round(
              (httpEvent.loaded / httpEvent.total) * 100,
            );
          }

          if (httpEvent.type === HttpEventType.Response) {
            this.uploading = false;
            this.uploadProgress = 100;

            if (this.fileInput?.nativeElement) {
              this.fileInput.nativeElement.value = '';
            }

            this.openInfoModal(
              'Archivo subido',
              httpEvent.body?.message || 'El archivo se ha subido correctamente.',
            );

            this.refreshCurrentDirectory();
          }
        },
        error: (error) => {
          console.error(error);

          this.uploading = false;

          if (this.fileInput?.nativeElement) {
            this.fileInput.nativeElement.value = '';
          }

          this.openInfoModal(
            'Error al subir archivo',
            error?.error?.message || 'No se pudo subir el archivo.',
          );
        },
      });
  }

  private openInfoModal(title: string, message: string): void {
    this.modalMode = 'info';
    this.modalTitle = title;
    this.modalMessage = message;
    this.modalConfirmText = 'Aceptar';
    this.modalCancelText = '';
    this.modalPlaceholder = '';
    this.modalInputValue = '';
    this.modalLoading = false;
    this.modalVisible = true;
  }

  createFolder(): void {
    this.pendingDeleteItem = null;
    this.modalMode = 'prompt';
    this.modalTitle = 'Nueva carpeta';
    this.modalMessage = 'Introduce el nombre de la carpeta que quieres crear.';
    this.modalConfirmText = 'Crear';
    this.modalCancelText = 'Cancelar';
    this.modalPlaceholder = 'Nombre de la carpeta';
    this.modalInputValue = '';
    this.modalLoading = false;
    this.modalVisible = true;
  }

  openDeleteModal(item: FileSystemItem): void {
    this.closeActionsMenu();

    if (item.isDirectory) {
      return;
    }

    this.pendingDeleteItem = item;
    this.modalMode = 'confirm';
    this.modalTitle = 'Eliminar archivo';
    this.modalMessage = `¿Seguro que quieres eliminar "${item.name}"?`;
    this.modalConfirmText = 'Eliminar';
    this.modalCancelText = 'Cancelar';
    this.modalPlaceholder = '';
    this.modalInputValue = '';
    this.modalLoading = false;
    this.modalVisible = true;
  }

  closeModal(): void {
    if (this.modalLoading) {
      return;
    }

    this.modalVisible = false;
    this.modalLoading = false;
    this.modalInputValue = '';
    this.pendingDeleteItem = null;
  }

  onModalConfirm(): void {
    if (this.modalMode === 'prompt') {
      this.confirmCreateFolder();
      return;
    }

    if (this.modalMode === 'confirm') {
      this.confirmDeleteFile();
      return;
    }

    this.closeModal();
  }

  private confirmCreateFolder(): void {
    const folderName = this.modalInputValue.trim();

    if (!folderName) {
      this.modalMessage = 'El nombre de la carpeta es obligatorio.';
      return;
    }

    this.modalLoading = true;
    this.errorMessage = '';

    this.fileSystemService
      .createFolder(this.data?.currentPath ?? '', folderName)
      .subscribe({
        next: (response) => {
          this.modalLoading = false;
          this.modalMode = 'info';
          this.modalTitle = 'Carpeta creada';
          this.modalMessage =
            response?.message || 'La carpeta se ha creado correctamente.';
          this.modalConfirmText = 'Aceptar';
          this.modalCancelText = '';
          this.modalInputValue = '';

          this.refreshCurrentDirectory();
        },
        error: (error) => {
          console.error('Error creando carpeta:', error);
          this.modalLoading = false;
          this.modalMessage =
            error?.error?.message || 'No se pudo crear la carpeta.';
        },
      });
  }

  private confirmDeleteFile(): void {
    if (!this.pendingDeleteItem) {
      this.closeModal();
      return;
    }

    this.modalLoading = true;
    this.errorMessage = '';

    this.fileSystemService
      .deleteFile(this.pendingDeleteItem.relativePath)
      .subscribe({
        next: (response) => {
          const deletedPath = this.pendingDeleteItem?.relativePath;

          if (this.selectedItem?.relativePath === deletedPath) {
            this.closePreview();
          }

          this.modalLoading = false;
          this.modalMode = 'info';
          this.modalTitle = 'Archivo eliminado';
          this.modalMessage =
            response?.message || 'El archivo se ha eliminado correctamente.';
          this.modalConfirmText = 'Aceptar';
          this.modalCancelText = '';
          this.pendingDeleteItem = null;

          this.refreshCurrentDirectory();
        },
        error: (error) => {
          console.error('Error eliminando archivo:', error);
          this.modalLoading = false;
          this.modalMessage =
            error?.error?.message || 'No se pudo eliminar el archivo.';
        },
      });
  }

  openItem(item: FileSystemItem): void {
    this.closeActionsMenu();

    if (item.isDirectory) {
      this.loadDirectory(item.relativePath);
      return;
    }

    this.closePreview();
    this.selectedItem = item;
    this.previewLoading = true;

    this.currentPreviewIndex = this.previewFiles.findIndex(
      (file) => file.relativePath === item.relativePath,
    );

    this.scrollToSelectedItem(item.relativePath);

    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    if (this.isImage(item)) {
      this.previewType = 'image';
      this.previewUrl = this.fileSystemService.getImageViewUrl(
        item.relativePath,
      );
      this.previewLoading = false;
      return;
    }

    if (this.isPdf(item)) {
      this.previewType = 'pdf';

      this.fileSystemService.getPdfPreviewBlob(item.relativePath).subscribe({
        next: (blob) => {
          this.revokeObjectUrl();
          this.objectUrl = URL.createObjectURL(blob);
          this.safePreviewUrl =
            this.sanitizer.bypassSecurityTrustResourceUrl(this.objectUrl);
          this.previewLoading = false;
        },
        error: (error) => {
          console.error('Error cargando PDF:', error);
          this.errorMessage = 'No se pudo cargar la vista previa del PDF.';
          this.previewLoading = false;
        },
      });

      return;
    }

    if (this.isText(item)) {
      this.previewType = 'text';

      this.fileSystemService.getTextPreview(item.relativePath).subscribe({
        next: (content) => {
          this.previewText = content;
          this.previewLoading = false;
        },
        error: (error) => {
          console.error('Error cargando texto:', error);
          this.errorMessage = 'No se pudo cargar la vista previa del texto.';
          this.previewLoading = false;
        },
      });

      return;
    }

    if (this.isVideo(item)) {
      this.previewType = 'video';
      this.previewUrl = this.fileSystemService.getVideoUrl(item.relativePath);
      this.previewLoading = false;
      return;
    }

    this.previewLoading = false;
  }

  hasPreviousPreview(): boolean {
    return this.currentPreviewIndex > 0;
  }

  hasNextPreview(): boolean {
    return (
      this.currentPreviewIndex >= 0 &&
      this.currentPreviewIndex < this.previewFiles.length - 1
    );
  }

  openPreviousPreview(): void {
    if (!this.hasPreviousPreview()) {
      return;
    }

    const previousItem = this.previewFiles[this.currentPreviewIndex - 1];
    this.openItem(previousItem);
  }

  openNextPreview(): void {
    if (!this.hasNextPreview()) {
      return;
    }

    const nextItem = this.previewFiles[this.currentPreviewIndex + 1];
    this.openItem(nextItem);
  }

  isPreviewSelected(item: FileSystemItem): boolean {
    return this.selectedItem?.relativePath === item.relativePath;
  }

  getItemRowId(relativePath: string): string {
    return `fs-row-${encodeURIComponent(relativePath)}`;
  }

  private scrollToSelectedItem(relativePath: string): void {
    requestAnimationFrame(() => {
      const row = document.getElementById(this.getItemRowId(relativePath));
      const wrapper = this.tableWrapper?.nativeElement;

      if (!row || !wrapper) {
        return;
      }

      const rowRect = row.getBoundingClientRect();
      const wrapperRect = wrapper.getBoundingClientRect();

      const isAbove = rowRect.top < wrapperRect.top;
      const isBelow = rowRect.bottom > wrapperRect.bottom;

      if (isAbove || isBelow) {
        row.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
        });
      }
    });
  }

  goToParent(): void {
    if (!this.data || this.data.parentPath === null) return;
    this.loadDirectory(this.data.parentPath);
  }

  goToBreadcrumb(path: string): void {
    this.loadDirectory(path);
  }

  downloadItem(item: FileSystemItem): void {
    this.closeActionsMenu();

    const url = this.fileSystemService.getDownloadUrl(item.relativePath);
    window.open(url, '_blank');
  }

  closePreview(): void {
    this.selectedItem = null;
    this.previewType = null;
    this.previewUrl = '';
    this.safePreviewUrl = null;
    this.previewText = '';
    this.previewLoading = false;
    this.currentPreviewIndex = -1;
    this.revokeObjectUrl();

    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  }

  private revokeObjectUrl(): void {
    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
      this.objectUrl = null;
    }
  }

  formatSize(size: number | null): string {
    if (size === null || size === undefined) return '-';
    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(0)} KB`;
    if (size < 1024 * 1024 * 1024) {
      return `${(size / (1024 * 1024)).toFixed(0)} MB`;
    }
    return `${(size / (1024 * 1024 * 1024)).toFixed(0)} GB`;
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleString('es-ES');
  }

  formatDateShort(date: string): string {
    return new Date(date).toLocaleDateString('es-ES');
  }

  isImage(item: FileSystemItem): boolean {
    return ['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(
      item.extension?.toLowerCase() ?? '',
    );
  }

  isPdf(item: FileSystemItem): boolean {
    return item.extension?.toLowerCase() === 'pdf';
  }

  isText(item: FileSystemItem): boolean {
    return ['txt', 'md', 'json', 'csv'].includes(
      item.extension?.toLowerCase() ?? '',
    );
  }

  isVideo(item: FileSystemItem): boolean {
    return ['mp4', 'webm', 'ogv', 'mov', 'mkv', 'avi', 'm4v'].includes(
      item.extension?.toLowerCase() ?? '',
    );
  }

  getItemTypeLabel(item: FileSystemItem): string {
    if (item.isDirectory) return 'Carpeta';
    if (this.isImage(item)) return 'Imagen';
    if (this.isPdf(item)) return 'PDF';
    if (this.isText(item)) return 'Texto';
    if (this.isVideo(item)) return 'Vídeo';
    return item.extension?.toUpperCase() || 'Archivo';
  }
}