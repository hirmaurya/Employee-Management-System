using EmployeeManagementAPI.DTOs;

namespace EmployeeManagementAPI.Interfaces
{
    public interface IDepartmentRepository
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
    }
}