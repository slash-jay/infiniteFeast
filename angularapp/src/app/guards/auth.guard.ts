import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { LoggerService } from '../services/logger.service';

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const logger = inject(LoggerService);

  if (authService.isLoggedIn()) {
    logger.debug('AuthGuard', 'Access granted - user is authenticated');
    return true;
  }
  logger.warn('AuthGuard', 'Access denied - redirecting to login');
  router.navigate(['/login']);
  return false;
};
