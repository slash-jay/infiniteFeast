import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { LoggerService } from '../services/logger.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const logger = inject(LoggerService);
  const stored = sessionStorage.getItem('auth');
  if (stored) {
    const auth = JSON.parse(stored);
    if (auth.token) {
      logger.debug('AuthInterceptor', `Attaching JWT token for: ${req.method} ${req.url}`);
      req = req.clone({
        setHeaders: {
          Authorization: `Bearer ${auth.token}`
        }
      });
    }
  } else {
    logger.debug('AuthInterceptor', `No auth token - unauthenticated request: ${req.method} ${req.url}`);
  }
  return next(req);
};
