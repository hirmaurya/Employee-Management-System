import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, MatSnackBarModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent {

  loginData = {
    email: '',
    password: ''
  };

  errorMessage = '';
  isLoading = false;
  showPassword = false;

  constructor(
    private api: ApiService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  login(): void {

    this.errorMessage = '';

    if (!this.loginData.email || !this.loginData.password) {
      this.errorMessage = 'Please enter email and password';
      return;
    }

    this.isLoading = true;

    this.api.loginAdmin(this.loginData).subscribe({
      next: (res: any) => {

        console.log('LOGIN RESPONSE FULL:', res);
        console.log('TOKEN:', res?.token);
        console.log('ADMIN:', res?.admin);

        if (!res || !res.token || !res.admin) {
          this.isLoading = false;
          this.showMessage('Invalid login response from backend');
          console.error('BAD LOGIN RESPONSE:', res);
          return;
        }

        localStorage.setItem('token', res.token);
        console.log(res.admin);
        localStorage.setItem(
          'adminId',
          res.admin.adminId.toString()
        );

        localStorage.setItem(
          'adminName',
          res.admin.adminName
        );

        localStorage.setItem(
          'email',
          res.admin.email
        );

        localStorage.setItem(
          'phoneNumber',
          res.admin.phoneNumber || ''
        );

        localStorage.setItem(
          'role',
          res.admin.role
        );

        localStorage.setItem(
          'profileImage',
          res.admin.profileImage || ''
        );

        console.log(
          'TOKEN SAVED:',
          localStorage.getItem('token')
        );

        this.isLoading = false;
        this.router.navigate(['/']);
      },

      error: (err) => {
        this.isLoading = false;
        console.error('LOGIN ERROR:', err);
        this.showMessage('Invalid credentials');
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
}