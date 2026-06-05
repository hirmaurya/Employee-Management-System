import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../services/api';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-department',
  standalone: true,
  imports: [CommonModule, FormsModule, MatSnackBarModule, ConfirmDialogComponent],
  templateUrl: './department.html',
  styleUrl: './department.css'
})
export class DepartmentComponent implements OnInit {

  departments: any[] = [];

  showEditModal = false;
  showAddForm = false;
  showUploadSection = false;

  currentPage = 1;
  itemsPerPage = 10;

  selectedFile: File | null = null;

  invalidRows: any[] = [];
  insertedCount = 0;
  duplicateCount = 0;
   searchText = '';

   showConfirmDialog = false;
confirmTitle = '';
confirmMessage = '';
confirmAction: (() => void) | null = null;

  addData = {
    departmentName: ''
  };

  editData = {
    departmentId: '',
    departmentName: ''
  };

  constructor(
    private api: ApiService,
    private snackBar: MatSnackBar
  ) {}
  
  openConfirmDialog(
  title: string,
  message: string,
  action: () => void
): void {
  this.confirmTitle = title;
  this.confirmMessage = message;
  this.confirmAction = action;
  this.showConfirmDialog = true;
}

confirmDialogAction(): void {
  if (this.confirmAction) {
    this.confirmAction();
  }

  this.showConfirmDialog = false;
}

closeConfirmDialog(): void {
  this.showConfirmDialog = false;
}

  ngOnInit(): void {
    this.loadDepartments();
  }

  loadDepartments(): void {
    this.api.getDepartments().subscribe({
      next: (res: any[]) => {
        this.departments = res;
        this.currentPage = 1;
      },
      error: (err: any) => {
        console.error(err);
      }
    });
  }

 get filteredDepartments() {
  return this.departments.filter((dept) =>
    !this.searchText ||
    dept.departmentName?.toLowerCase().includes(
      this.searchText.toLowerCase()
    )
  );
}

get paginatedDepartments() {
  const start =
    (this.currentPage - 1) * this.itemsPerPage;

  return this.filteredDepartments.slice(
    start,
    start + this.itemsPerPage
  );
}
resetPagination(): void {
  this.currentPage = 1;
}
  nextPage(): void {
    if (this.currentPage * this.itemsPerPage < this.filteredDepartments.length) {
      this.currentPage++;
    }
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  showMessage(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      horizontalPosition: 'right',
      verticalPosition: 'bottom'
    });
  }

  allowDepartmentInput(event: KeyboardEvent): void {
    const char = event.key;
    const input = event.target as HTMLInputElement;

    if (!/^[a-zA-Z ]$/.test(char)) {
      event.preventDefault();
      this.showMessage('Only alphabets allowed');
      return;
    }

    if (input.value.length >= 40) {
      event.preventDefault();
    }
  }

  toggleAddForm(): void {
    this.showUploadSection = false;
    this.showEditModal = false;
    this.showAddForm = !this.showAddForm;
  }

  toggleUploadSection(): void {
    this.showAddForm = false;
    this.showEditModal = false;
    this.showUploadSection = !this.showUploadSection;
  }

  cancelAddForm(): void {
    this.addData = {
      departmentName: ''
    };

    this.showAddForm = false;
  }

  openEdit(dept: any): void {
    this.showAddForm = false;
    this.showUploadSection = false;

    this.editData = {
      departmentId: dept.departmentId,
      departmentName: dept.departmentName || ''
    };

    this.showEditModal = true;
  }

  closeModal(): void {
    this.showEditModal = false;

    this.editData = {
      departmentId: '',
      departmentName: ''
    };
  }

  addDepartment(): void {
    if (!this.addData.departmentName.trim()) {
      this.showMessage('Enter department name');
      return;
    }

    const payload = {
      departmentName: this.addData.departmentName
    };

    this.api.addDepartment(payload).subscribe({
      next: () => {
        this.showMessage('Department added successfully');
        this.loadDepartments();

        this.addData = {
          departmentName: ''
        };

        this.showAddForm = false;
      },
      error: () => {
        this.showMessage('Add failed');
      }
    });
  }

  saveDepartment(): void {
    if (!this.editData.departmentName.trim()) {
      this.showMessage('Enter department name');
      return;
    }

    this.api.updateDepartment(
      this.editData.departmentId,
      this.editData.departmentName
    ).subscribe({
      next: () => {
        this.showMessage('Department updated successfully');
        this.loadDepartments();
        this.closeModal();
      },
      error: (err: any) => {
        console.error(err);
        this.showMessage('Update failed');
      }
    });
  }

  deleteDepartment(dept: any): void {
  if (!dept.departmentId) {
    this.showMessage('Invalid department');
    return;
  }

  this.openConfirmDialog(
    'Delete Department',
    `Delete ${dept.departmentName}?`,
    () => {
      this.api.deleteDepartment(dept.departmentId).subscribe({
        next: () => {
          this.showMessage('Deleted successfully');
          this.loadDepartments();
        },
        error: (err: any) => {
          console.error(err);
          this.showMessage('Delete failed');
        }
      });
    }
  );
}

  onFileSelected(event: any): void {
    const file = event.target.files[0];

    if (file) {
      this.selectedFile = file;
    }
  }

  uploadDepartmentExcel(): void {
    if (!this.selectedFile) {
      this.showMessage('Please select a file first');
      return;
    }

    const formData = new FormData();
    formData.append('file', this.selectedFile);

    this.api.uploadDepartmentExcel(formData).subscribe({
      next: (res: any) => {
        this.invalidRows = res.invalidRows || [];
        this.selectedFile = null;

        const fileInput = document.querySelector(
          '.file-input'
        ) as HTMLInputElement;

        if (fileInput) {
          fileInput.value = '';
        }

        this.loadDepartments();
        this.showUploadSection = false;

        this.showMessage(
          `Inserted: ${res.insertedCount}, Duplicates: ${res.duplicateCount}`
        );
      },
      error: (err: any) => {
        console.error(err);
        this.showMessage('Upload failed');
      }
    });
  }

  exportDepartments(): void {
    this.api.exportDepartments().subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = 'Department_Import_Template.xlsx';
        a.click();

        window.URL.revokeObjectURL(url);
      },
      error: () => {
        this.showMessage('Export failed');
      }
    });
  }

 clearAllDepartments(): void {
  this.openConfirmDialog(
    'Clear All Departments',
    'Are you sure you want to delete all department data?',
    () => {
      this.api.clearAllDepartments().subscribe({
        next: () => {
          this.departments = [];
          this.currentPage = 1;
          this.invalidRows = [];
          this.insertedCount = 0;
          this.duplicateCount = 0;
          this.showEditModal = false;

          this.showMessage(
            'All department data cleared successfully'
          );
        },
        error: (err: any) => {
          console.error(err);
          this.showMessage(
            'Failed to clear department data'
          );
        }
      });
    }
  );
}

  exportPreviewExcel(): void {
  if (!this.invalidRows.length) {
    this.showMessage('No preview data to export');
    return;
  }

  import('xlsx').then((XLSX) => {
    const exportData = this.invalidRows.map(row => ({
      'Row Number': row.rowNumber,
      'Department Name': row.departmentName,
      'Status': row.errorMessage
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      'Department Preview'
    );

    XLSX.writeFile(
      workbook,
      'Department_Preview.xlsx'
    );
  });
  }
}