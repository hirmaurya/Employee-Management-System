import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../services/api';


@Component({
  selector: 'app-employee',
  standalone: true,
  imports: [CommonModule, FormsModule, MatSnackBarModule],
  templateUrl: './employee.html',
  styleUrl: './employee.css'
})
export class EmployeeComponent implements OnInit {

  employees: any[] = [];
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
selectedDepartment = '';
selectedStatus = '';

showConfirmDialog = false;
confirmTitle = '';
confirmMessage = '';
confirmAction: (() => void) | null = null;

  addData = {
    employeeName: '',
    employeeEmail: '',
    phoneNumber: '',
    departmentId: ''
  };

  editData = {
    actualEmployeeId: 0,
    employeeName: '',
    employeeEmail: '',
    phoneNumber: '',
    departmentId: ''
  };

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

  constructor(
    private api: ApiService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadEmployees();
    this.fetchDepartments();
  }

  loadEmployees(): void {
    this.api.getEmployees().subscribe({
      next: (res: any[]) => {
        this.employees = [...res];
        this.currentPage = 1;
      },
      error: (err) => {
        console.error(err);
      }
    });
  }

  fetchDepartments(): void {
  this.api.getDepartments().subscribe({
    next: (res: any[]) => {
      this.departments = res.filter(
        (dept, index, self) =>
          index === self.findIndex(
            d => d.departmentId === dept.departmentId
          )
      );
    },
    error: (err) => {
      console.error(err);
    }
  });
}

get filteredEmployees() {
  return this.employees.filter((emp) => {

    const matchesSearch =
      !this.searchText ||
      emp.employeeName?.toLowerCase().includes(
        this.searchText.toLowerCase()
      ) ||
      emp.employeeEmail?.toLowerCase().includes(
        this.searchText.toLowerCase()
      );

    const matchesDepartment =
      !this.selectedDepartment ||
      emp.departmentId == this.selectedDepartment;

    const matchesStatus =
      !this.selectedStatus ||
      (
        this.selectedStatus === 'active' &&
        (
          emp.isActive === true ||
          emp.isActive === 1 ||
          emp.isActive === '1'
        )
      ) ||
      (
        this.selectedStatus === 'inactive' &&
        (
          emp.isActive === false ||
          emp.isActive === 0 ||
          emp.isActive === '0'
        )
      );

    return (
      matchesSearch &&
      matchesDepartment &&
      matchesStatus
    );
  });
}

get paginatedEmployees() {
  const start =
    (this.currentPage - 1) * this.itemsPerPage;

  return this.filteredEmployees.slice(
    start,
    start + this.itemsPerPage
  );
}

resetPagination(): void {
  this.currentPage = 1;
}

nextPage(): void {
  if (
    this.currentPage * this.itemsPerPage <
    this.filteredEmployees.length
  ) {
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

  openEdit(emp: any): void {
    this.editData = {
      actualEmployeeId: emp.actualEmployeeId,
      employeeName: emp.employeeName,
      employeeEmail: emp.employeeEmail,
      phoneNumber: emp.phoneNumber,
      departmentId: emp.departmentId
    };

    this.showEditModal = true;
    this.showAddForm = false;
    this.showUploadSection = false;
  }

  closeModal(): void {
    this.showEditModal = false;

    this.editData = {
      actualEmployeeId: 0,
      employeeName: '',
      employeeEmail: '',
      phoneNumber: '',
      departmentId: ''
    };
  }

  toggleAddForm(): void {
    this.showAddForm = !this.showAddForm;
    this.showUploadSection = false;
    this.showEditModal = false;
  }

  toggleUploadSection(): void {
    this.showUploadSection = !this.showUploadSection;
    this.showAddForm = false;
    this.showEditModal = false;
  }

  addEmployee(): void {
    this.api.addEmployee(this.addData).subscribe({
      next: () => {
        this.showMessage('Employee added successfully');
        this.loadEmployees();
        this.fetchDepartments();

        this.addData = {
          employeeName: '',
          employeeEmail: '',
          phoneNumber: '',
          departmentId: ''
        };

        this.showAddForm = false;
      },
      error: () => {
        this.showMessage('Add failed');
      }
    });
  }

  saveEmployee(): void {
    this.api.updateEmployee(
      this.editData.actualEmployeeId,
      {
        employeeName: this.editData.employeeName,
        employeeEmail: this.editData.employeeEmail,
        phoneNumber: this.editData.phoneNumber,
        departmentId: this.editData.departmentId
      }
    ).subscribe({
      next: () => {
        this.showMessage('Employee updated successfully');
        this.showEditModal = false;
        this.loadEmployees();
      },
      error: () => {
        this.showMessage('Update failed');
      }
    });
  }

deleteEmployee(emp: any): void {
  if (!confirm(`Delete ${emp.employeeName}?`)) {
    return;
  }

  this.api.deleteEmployee(emp.actualEmployeeId).subscribe({
    next: () => {
      this.showMessage('Deleted successfully');
      this.loadEmployees();
    }
  });
}

  onFileSelected(event: any): void {
    this.selectedFile = event.target.files[0] || null;
  }

  uploadExcel(): void {
    if (!this.selectedFile) {
      this.showMessage('Please select a file first');
      return;
    }

    const formData = new FormData();
    formData.append('file', this.selectedFile);

    this.api.uploadExcel(formData).subscribe({
      next: (res: any) => {
        this.invalidRows = res.invalidRows || [];
        this.insertedCount = res.insertedCount || 0;
        this.duplicateCount = res.duplicateCount || 0;

        this.selectedFile = null;

        const fileInput = document.querySelector('.file-input') as HTMLInputElement;
        if (fileInput) {
          fileInput.value = '';
        }

        this.loadEmployees();
        this.fetchDepartments();

        this.showMessage(
          `Inserted: ${this.insertedCount}, Duplicates: ${this.duplicateCount}`
        );
      },
      error: (err) => {
        console.error(err);
        this.showMessage('Upload failed');
      }
    });
  }

  exportEmployees(): void {
    this.api.exportEmployees().subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');

        a.href = url;
        a.download = 'Employees.xlsx';
        a.click();

        window.URL.revokeObjectURL(url);
      }
    });
  }

  clearAllEmployees(): void {
  this.openConfirmDialog(
    'Clear All Employees',
    'Are you sure you want to delete all employee data?',
    () => {
      this.api.clearAllEmployees().subscribe({
        next: () => {
          this.employees = [];
          this.invalidRows = [];
          this.insertedCount = 0;
          this.duplicateCount = 0;
          this.currentPage = 1;

          this.showMessage(
            'All employee data cleared'
          );
        },
        error: () => {
          this.showMessage(
            'Failed to clear employee data'
          );
        }
      });
    }
  );
}
  allowNameInput(event: KeyboardEvent): void {
  const char = event.key;
  const input = event.target as HTMLInputElement;

  if (!/^[a-zA-Z ]$/.test(char)) {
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

cancelAddForm(): void {
  this.addData = {
    employeeName: '',
    employeeEmail: '',
    phoneNumber: '',
    departmentId: ''
  };

  this.showAddForm = false;
}
exportPreviewExcel(): void {
  if (!this.invalidRows.length) {
    this.showMessage('No preview data to export');
    return;
  }

  import('xlsx').then((XLSX) => {
    const exportData = this.invalidRows.map(row => ({
      'Row Number': row.rowNumber,
      'Employee Name': row.employeeName,
      'Employee Email': row.employeeEmail,
      'Phone Number': row.phoneNumber,
      'Department Name': row.departmentName,
      'Status': row.errorMessage
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      'Employee Preview'
    );

    XLSX.writeFile(
      workbook,
      'Employee_Preview.xlsx'
    );
  });
}

}