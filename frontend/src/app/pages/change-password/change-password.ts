import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api';

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './change-password.html',
  styleUrl: './change-password.css'
})
export class ChangePasswordComponent {

  adminId = Number(localStorage.getItem('adminId'));

  oldPassword = '';
  newPassword = '';
  confirmPassword = '';

  successMessage = '';
  errorMessage = '';

  constructor(private api: ApiService) {}

  changePassword(): void {

    this.successMessage = '';
    this.errorMessage = '';

    if (this.newPassword !== this.confirmPassword) {
      this.errorMessage = 'New passwords do not match';
      return;
    }

    const data = {
      adminId: this.adminId,
      oldPassword: this.oldPassword,
      newPassword: this.newPassword
    };

    this.api.changePassword(data).subscribe({
      next: () => {
        this.successMessage = 'Password changed successfully';

        this.oldPassword = '';
        this.newPassword = '';
        this.confirmPassword = '';
      },

      error: (err) => {
        this.errorMessage =
          err.error || 'Failed to change password';
      }
    });
  }
}