import { Injectable } from '@angular/core';
import { environment } from '../environments/environment';

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  OFF = 4
}

export interface LogEntry {
  timestamp: string;
  level: string;
  source: string;
  message: string;
  data?: any;
}

@Injectable({
  providedIn: 'root'
})
export class LoggerService {
  private logLevel: LogLevel = environment.production ? LogLevel.WARN : LogLevel.DEBUG;
  private logHistory: LogEntry[] = [];
  private maxHistory = 200;

  debug(source: string, message: string, data?: any): void {
    this.log(LogLevel.DEBUG, source, message, data);
  }

  info(source: string, message: string, data?: any): void {
    this.log(LogLevel.INFO, source, message, data);
  }

  warn(source: string, message: string, data?: any): void {
    this.log(LogLevel.WARN, source, message, data);
  }

  error(source: string, message: string, data?: any): void {
    this.log(LogLevel.ERROR, source, message, data);
  }

  getHistory(): LogEntry[] {
    return [...this.logHistory];
  }

  clearHistory(): void {
    this.logHistory = [];
  }

  private log(level: LogLevel, source: string, message: string, data?: any): void {
    if (level < this.logLevel) return;

    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level: LogLevel[level],
      source,
      message,
      data
    };

    this.logHistory.push(entry);
    if (this.logHistory.length > this.maxHistory) {
      this.logHistory.shift();
    }

    const prefix = `[${entry.timestamp}] [${entry.level}] [${source}]`;
    switch (level) {
      case LogLevel.DEBUG:
        console.debug(`${prefix} ${message}`, data ?? '');
        break;
      case LogLevel.INFO:
        console.log(`${prefix} ${message}`, data ?? '');
        break;
      case LogLevel.WARN:
        console.warn(`${prefix} ${message}`, data ?? '');
        break;
      case LogLevel.ERROR:
        console.error(`${prefix} ${message}`, data ?? '');
        break;
    }
  }
}
