import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: 'auth',
    loadComponent: () =>
      import('./pages/auth/auth').then(m => m.Auth)
  },
  {
    path: 'task-board',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/task-board/task-board')
        .then(m => m.TaskBoardComponent)
  },
  {
    path: '',
    redirectTo: 'auth',
    pathMatch: 'full'
  },
  {
    path: '**',
    redirectTo: 'auth'
  }
];
