import { CanActivateFn } from '@angular/router';
import { inject } from '@angular/core';

import { Auth } from './auth';

export const authGuard: CanActivateFn = () => {
  return inject(Auth).isAuthenticated();
};
