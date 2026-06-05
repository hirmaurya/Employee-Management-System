import { Component, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatSnackBarModule
  ],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css'
})
export class SidebarComponent {

  isOpen = true;
  showAdminMenu = false;

  adminName = '';
  role = '';
  profileImage = '';

  constructor(
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.loadAdminData();

    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.loadAdminData();
      }
    });
  }

  showMessage(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 2500,
      horizontalPosition: 'right',
      verticalPosition: 'bottom'
    });
  }

  loadAdminData(): void {
    this.adminName =
      localStorage.getItem('adminName') || 'Admin';

    this.role =
      localStorage.getItem('role') || 'Super Administrator';

    this.profileImage =
      localStorage.getItem('profileImage') || '';

    console.log('SIDEBAR IMAGE:', this.profileImage);
  }

  toggleSidebar(): void {
    this.isOpen = !this.isOpen;

    if (!this.isOpen) {
      this.showAdminMenu = false;
    }
  }

  toggleAdminMenu(): void {
    this.showAdminMenu = !this.showAdminMenu;
  }

  logout(): void {
    localStorage.clear();

    this.showMessage('Logged out successfully');

    setTimeout(() => {
      this.router.navigate(['/login']);
    }, 300);
  }

  @HostListener('window:storage')
  onStorageChange(): void {
    this.loadAdminData();
  }

  @HostListener('document:click', ['$event'])
  clickOutside(event: Event): void {
    const target = event.target as HTMLElement;

    if (!target.closest('.admin-profile')) {
      this.showAdminMenu = false;
    }
  }
}