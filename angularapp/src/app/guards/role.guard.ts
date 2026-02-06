import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { LoggerService } from '../services/logger.service';

export const roleGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const logger = inject(LoggerService);

  const expectedRole = route.data?.['role'] as string;

  if (authService.isLoggedIn() && authService.getRole() === expectedRole) {
    logger.debug('RoleGuard', `Access granted for role: ${expectedRole}`);
    return true;
  }

  logger.warn('RoleGuard', `Access denied - expected role: ${expectedRole}, actual: ${authService.getRole()}`);
  router.navigate(['/login']);
  return false;
};
