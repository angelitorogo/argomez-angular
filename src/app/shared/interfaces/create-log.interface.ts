export enum LogLevel {
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
  DEBUG = 'DEBUG',
}

export enum LogStatus {
  SUCCESS = 'SUCCESS',
  FAILURE = 'FAILURE',
  PENDING = 'PENDING',
}

export enum ActorType {
  USER = 'USER',
  SYSTEM = 'SYSTEM',
  ADMIN = 'ADMIN',
  SERVICE = 'SERVICE',
  ANONYMOUS = 'ANONYMOUS',
}

export interface CreateLogDto {
  eventName: string;
  service: string;

  action?: string;
  message?: string;
  level?: LogLevel;
  status?: LogStatus;
  module?: string;
  appName?: string;
  environment?: string;
  actorType?: ActorType;
  userId?: string;
  userEmail?: string;
  userRole?: string;
  entityType?: string;
  entityId?: string;
  ipAddress?: string;
  userAgent?: string;
  origin?: string;
  method?: string;
  path?: string;
  requestId?: string;
  correlationId?: string;
  errorCode?: string;
  errorStack?: string;
  metadata?: Record<string, any>;
}