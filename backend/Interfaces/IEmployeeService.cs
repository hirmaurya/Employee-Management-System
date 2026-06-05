using EmployeeManagementAPI.DTOs;
using Microsoft.AspNetCore.Http;

namespace EmployeeManagementAPI.Interfaces
{
    public interface IEmployeeService
    {
        Task<IEnumerable<EmployeeDto>> GetEmployeesAsync();

        Task AddEmployeeAsync(
            string employeeName,
            string employeeEmail,
            string phoneNumber,
            string departmentId,
            string createdBy,
            string createdIP
        );

        Task UpdateEmployeeAsync(
            int employeeId,
            string employeeName,
            string employeeEmail,
            string phoneNumber,
            string departmentId,
            string updatedBy,
            string updatedIP
        );

        Task DeleteEmployeeAsync(
            int employeeId,
            string deletedBy,
            string deletedIP
        );

        Task ChangeEmployeeDepartmentAsync(
            int employeeId,
            string departmentId,
            string updatedBy,
            string updatedIP
        );

        Task<bool> EmployeeExistsAsync(
            string email,
            string phoneNumber
        );
        Task ClearAllEmployeesAsync();
        Task<object> ImportExcelAsync(IFormFile file);
    }

}