import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, MatSnackBarModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class ProfileComponent implements OnInit {

  adminId = 0;

  profileData: any = {
    adminName: '',
    email: '',
    phoneNumber: '',
    role: '',
    profileImage: ''
  };

  selectedFile!: File;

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

  ngOnInit(): void {
    this.adminId = Number(localStorage.getItem('adminId'));

    this.loadProfile();
  }

 loadProfile(): void {
  this.api.getAdminProfile(this.adminId).subscribe((res: any) => {

    if (res.profileImage || res.ProfileImage) {
      const image =
        res.profileImage || res.ProfileImage;

      res.profileImage =
        `https://localhost:44364${image}`;
    }

    this.profileData = res;
  });
}

  onFileSelected(event: any): void {
    this.selectedFile = event.target.files[0];
  }

 uploadImage(): void {
  if (!this.selectedFile) return;

  this.api.uploadProfileImage(
    this.adminId,
    this.selectedFile
  ).subscribe((res: any) => {

    const fullImageUrl =
      `https://localhost:44364${res}`;

    this.profileData.profileImage = fullImageUrl;

    localStorage.setItem(
      'profileImage',
      fullImageUrl
    );

    window.dispatchEvent(new Event('storage'));

   this.showMessage('Profile image updated');
  });
}

  saveProfile(): void {
    this.api.updateAdminProfile(this.profileData)
      .subscribe(() => {

        localStorage.setItem(
          'adminName',
          this.profileData.adminName
        );

        localStorage.setItem(
          'email',
          this.profileData.email
        );

        localStorage.setItem(
          'phoneNumber',
          this.profileData.phoneNumber
        );

        this.showMessage('Profile updated successfully');
      });
  }
}