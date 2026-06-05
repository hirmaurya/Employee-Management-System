import { Routes } from '@angular/router';

import { LoginComponent } from './pages/login/login';
import { DashboardComponent } from './pages/dashboard/dashboard';
import { DepartmentComponent } from './pages/department/department';
import { EmployeeComponent } from './pages/employee/employee';
import { ProfileComponent } from './pages/profile/profile';
import { ChangePasswordComponent } from './pages/change-password/change-password';

import { MainLayoutComponent } from './layout/main-layout/main-layout';

import { authGuard } from './guards/auth-guard';
import { guestGuard } from './guards/guest-guard';

export const routes: Routes = [
  {
    path: 'login',
    component: LoginComponent,
    canActivate: [guestGuard]
  },

  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        component: DashboardComponent
      },
      {
        path: 'department',
        component: DepartmentComponent
      },
      {
        path: 'employee',
        component: EmployeeComponent
      },
      {
        path: 'profile',
        component: ProfileComponent
      },
      {
        path: 'change-password',
        component: ChangePasswordComponent
      }
    ]
  }
];