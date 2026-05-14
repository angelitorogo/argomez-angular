export interface FileSystemBreadcrumb {
  name: string;
  path: string;
}

export interface FileSystemItem {
  name: string;
  relativePath: string;
  isDirectory: boolean;
  extension: string | null;
  size: number | null;
  modifiedAt: string;
}

export interface FileSystemResponse {
  currentPath: string;
  currentName: string;
  isRoot: boolean;
  parentPath: string | null;
  breadcrumbs: FileSystemBreadcrumb[];
  items: FileSystemItem[];
}

export interface CreateFolderResponse {
  message: string;
  name: string;
  createdPath: string;
}

export interface UploadFileResponse {
  message: string;
  name: string;
  uploadedPath: string;
}

export interface DeleteFileResponse {
  message: string;
  deletedPath: string;
}