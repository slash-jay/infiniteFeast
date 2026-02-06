import { TestBed } from '@angular/core/testing';
import { LoggerService, LogLevel } from './logger.service';

describe('LoggerService', () => {
  let service: LoggerService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LoggerService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should log info messages and store in history', () => {
    spyOn(console, 'log');
    service.info('TestSource', 'Test info message');

    const history = service.getHistory();
    expect(history.length).toBe(1);
    expect(history[0].level).toBe('INFO');
    expect(history[0].source).toBe('TestSource');
    expect(history[0].message).toBe('Test info message');
  });

  it('should log warn messages', () => {
    spyOn(console, 'warn');
    service.warn('TestSource', 'Warning message');

    const history = service.getHistory();
    expect(history.length).toBe(1);
    expect(history[0].level).toBe('WARN');
  });

  it('should log error messages', () => {
    spyOn(console, 'error');
    service.error('TestSource', 'Error message', { code: 500 });

    const history = service.getHistory();
    expect(history.length).toBe(1);
    expect(history[0].level).toBe('ERROR');
    expect(history[0].data).toEqual({ code: 500 });
  });

  it('should log debug messages', () => {
    spyOn(console, 'debug');
    service.debug('TestSource', 'Debug message');

    const history = service.getHistory();
    expect(history.length).toBe(1);
    expect(history[0].level).toBe('DEBUG');
  });

  it('should maintain log history order', () => {
    spyOn(console, 'log');
    spyOn(console, 'warn');
    service.info('A', 'First');
    service.warn('B', 'Second');

    const history = service.getHistory();
    expect(history.length).toBe(2);
    expect(history[0].source).toBe('A');
    expect(history[1].source).toBe('B');
  });

  it('should clear history', () => {
    spyOn(console, 'log');
    service.info('A', 'Message');
    expect(service.getHistory().length).toBe(1);

    service.clearHistory();
    expect(service.getHistory().length).toBe(0);
  });

  it('should include timestamp in log entries', () => {
    spyOn(console, 'log');
    service.info('TestSource', 'Timestamp test');

    const history = service.getHistory();
    expect(history[0].timestamp).toBeDefined();
    expect(history[0].timestamp.length).toBeGreaterThan(0);
  });

  it('should return a copy of history, not reference', () => {
    spyOn(console, 'log');
    service.info('A', 'msg');
    const history1 = service.getHistory();
    const history2 = service.getHistory();
    expect(history1).not.toBe(history2);
    expect(history1).toEqual(history2);
  });
});
