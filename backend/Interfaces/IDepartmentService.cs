using EmployeeManagementAPI.DTOs;
using Microsoft.AspNetCore.Http;

namespace EmployeeManagementAPI.Interfaces
{
    public interface IDepartmentService
    {
        Task<IEnumerable<DepartmentDto>> GetDepartmentsAsync();

        Task AddDepartmentAsync(
            string departmentName,
            string createdBy,
            string createdIP
        );

        Task UpdateDepartmentAsync(
            string departmentId,
            string departmentName,
            string updatedBy,
            string updatedIP
        );

        Task DeleteDepartmentAsync(
            string departmentId,
            string deletedBy,
            string deletedIP
        );

        Task<object> ImportDepartmentExcelAsync(IFormFile file);

        Task<byte[]> ExportDepartmentsAsync();

        Task ClearAllDepartmentsAsync(
            string deletedBy,
            string deletedIP
        );
    }
}