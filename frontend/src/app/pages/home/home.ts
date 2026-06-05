import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../services/api';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, MatSnackBarModule],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class HomeComponent {

  employee = {
    employeeName: '',
    employeeEmail: '',
    phoneNumber: '',
    departmentId: ''
  };

  departments = [
    { id: '00001', name: 'Information Technology' },
    { id: '00002', name: 'Computer Engineering' },
    { id: '00003', name: 'Mechanical Engineering' },
    { id: '00004', name: 'Electrical Engineering' },
    { id: '00005', name: 'Aeronautical Engineering' },
    { id: '00006', name: 'Civil Engineering' },
    { id: '00007', name: 'Electronics Engineering' }
  ];

  constructor(
    private api: ApiService,
    private snackBar: MatSnackBar
  ) {}

  showMessage(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      horizontalPosition: 'right',
      verticalPosition: 'bottom'
    });
  }

  allowNameInput(event: KeyboardEvent): void {
    const input = event.target as HTMLInputElement;

    if (!/^[a-zA-Z ]$/.test(event.key)) {
      event.preventDefault();
      this.showMessage('Only alphabets allowed');
      return;
    }

    if (input.value.length >= 30) {
      event.preventDefault();
    }
  }

  allowPhoneInput(event: KeyboardEvent): void {
    const input = event.target as HTMLInputElement;

    if (!/^[0-9]$/.test(event.key)) {
      event.preventDefault();
      this.showMessage('Only numbers allowed');
      return;
    }

    if (input.value.length >= 10) {
      event.preventDefault();
      this.showMessage('Only 10 digits allowed');
    }
  }

  addEmployee(): void {

    if (!this.employee.employeeName.trim()) {
      this.showMessage('Enter employee name');
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(this.employee.employeeEmail)) {
      this.showMessage('Enter valid email');
      return;
    }

    if (this.employee.phoneNumber.length !== 10) {
      this.showMessage('Phone must be 10 digits');
      return;
    }

    if (!this.employee.departmentId) {
      this.showMessage('Select department');
      return;
    }

    const payload = {
      employeeName: this.employee.employeeName,
      employeeEmail: this.employee.employeeEmail,
      phoneNumber: this.employee.phoneNumber,
      departmentId: this.employee.departmentId
    };

    this.api.addEmployee(payload).subscribe({
      next: () => {
        this.showMessage('Employee added successfully');

        setTimeout(() => {
          this.employee = {
            employeeName: '',
            employeeEmail: '',
            phoneNumber: '',
            departmentId: ''
          };
        });
      },
      error: (err) => {
        console.log(err);
        this.showMessage('Add failed');
      }
    });
  }
}