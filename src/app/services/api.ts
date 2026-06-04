import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
 

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  private baseUrl = 'https://localhost:44364/api';

  constructor(private http: HttpClient) {}

 // ================= DEPARTMENT =================
// ================= DEPARTMENT =================

getDepartments() {
  return this.http.get<any[]>(
    `${this.baseUrl}/Department`
  );
}

addDepartment(data: any) {
  return this.http.post(
    `${this.baseUrl}/Department`,
    JSON.stringify(data.departmentName),
    {
      headers: {
        'Content-Type': 'application/json'
      },
      responseType: 'text'
    }
  );
}

updateDepartment(departmentId: string, departmentName: string) {
  return this.http.put(
    `${this.baseUrl}/Department?departmentId=${departmentId}&departmentName=${departmentName}`,
    {},
    {
      responseType: 'text'
    }
  );
}

deleteDepartment(departmentId: string) {
  return this.http.delete(
    `${this.baseUrl}/Department/${departmentId}`,
    {
      responseType: 'text'
    }
  );
}

uploadDepartmentExcel(formData: FormData) {
  return this.http.post(
    `${this.baseUrl}/Department/ImportExcel`,
    formData
  );
}

exportDepartments() {
  return this.http.get(
    `${this.baseUrl}/Department/ExportDepartments`,
    {
      responseType: 'blob'
    }
  );
}

clearAllDepartments() {
  return this.http.delete(
    `${this.baseUrl}/Department/ClearAllDepartments`,
    {
      responseType: 'text'
    }
  );
}

  // ================= EMPLOYEE =================

  getEmployees() {
    return this.http.get<any[]>(
      `${this.baseUrl}/Employee/GetEmployees`
    );
  }

  addEmployee(data: any) {
    return this.http.post(
      `${this.baseUrl}/Employee/AddEmployee`,
      data,
      {
        responseType: 'text'
      }
    );
  }

  updateEmployee(id: number, data: any) {
    return this.http.put(
      `${this.baseUrl}/Employee/UpdateEmployee/${id}`,
      data,
      {
        responseType: 'text'
      }
    );
  }

  deleteEmployee(id: number) {
    return this.http.delete(
      `${this.baseUrl}/Employee/DeleteEmployee/${id}`,
      {
        responseType: 'text'
      }
    );
  }

  changeEmployeeDepartment(employeeId: number, departmentId: string) {
    return this.http.put(
      `${this.baseUrl}/Employee/ChangeDepartment?employeeId=${employeeId}&departmentId=${departmentId}`,
      {},
      {
        responseType: 'text'
      }
    );
  }

  uploadExcel(formData: FormData) {
    return this.http.post(
      `${this.baseUrl}/Employee/ImportExcel`,
      formData
    );
  }

  importExcel(file: File) {
    const formData = new FormData();

    formData.append('file', file);

    return this.http.post<any>(
      `${this.baseUrl}/Employee/ImportExcel`,
      formData
    );
  }

  exportEmployees() {
    return this.http.get(
      `${this.baseUrl}/Employee/ExportEmployees`,
      {
        responseType: 'blob'
      }
    );
  }

  clearAllEmployees() {
    return this.http.delete(
      `${this.baseUrl}/Employee/ClearAllEmployees`,
      {
        responseType: 'text'
      }
    );
  }
  // ================= ADMIN =================

loginAdmin(data: any) {
  return this.http.post<any>(
    `${this.baseUrl}/Admin/Login`,
    data
  );
}

getAdminProfile(adminId: number) {
  return this.http.get<any>(
    `${this.baseUrl}/Admin/Profile/${adminId}`
  );
}

updateAdminProfile(data: any) {
  return this.http.put(
    `${this.baseUrl}/Admin/UpdateProfile`,
    data,
    {
      responseType: 'text'
    }
  );
}

changePassword(data: any) {
  return this.http.put(
    `${this.baseUrl}/Admin/ChangePassword`,
    data,
    {
      responseType: 'text'
    }
  );
}

uploadProfileImage(adminId: number, file: File) {
  const formData = new FormData();

  formData.append('file', file);

  return this.http.post(
    `${this.baseUrl}/Admin/UploadProfileImage/${adminId}`,
    formData,
    {
      responseType: 'text'
    }
  );
}
}