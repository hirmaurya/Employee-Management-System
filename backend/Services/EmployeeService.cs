using EmployeeManagementAPI.DTOs;
using EmployeeManagementAPI.Interfaces;
using Microsoft.AspNetCore.Http;

namespace EmployeeManagementAPI.Services
{
    public class EmployeeService : IEmployeeService
    {
        private readonly IEmployeeRepository _repository;

        public EmployeeService(IEmployeeRepository repository)
        {
            _repository = repository;
        }

        public async Task<IEnumerable<EmployeeDto>> GetEmployeesAsync()
        {
            return await _repository.GetEmployeesAsync();
        }

        public async Task AddEmployeeAsync(
            string employeeName,
            string employeeEmail,
            string phoneNumber,
            string departmentId,
            string createdBy,
            string createdIP)
        {
            await _repository.AddEmployeeAsync(
                employeeName,
                employeeEmail,
                phoneNumber,
                departmentId,
                createdBy,
                createdIP
            );
        }

        public async Task UpdateEmployeeAsync(
            int employeeId,
            string employeeName,
            string employeeEmail,
            string phoneNumber,
            string departmentId,
            string updatedBy,
            string updatedIP)
        {
            await _repository.UpdateEmployeeAsync(
                employeeId,
                employeeName,
                employeeEmail,
                phoneNumber,
                departmentId,
                updatedBy,
                updatedIP
            );
        }

        public async Task DeleteEmployeeAsync(
            int employeeId,
            string deletedBy,
            string deletedIP)
        {
            await _repository.DeleteEmployeeAsync(
                employeeId,
                deletedBy,
                deletedIP
            );
        }

        public async Task ChangeEmployeeDepartmentAsync(
            int employeeId,
            string departmentId,
            string updatedBy,
            string updatedIP)
        {
            await _repository.ChangeEmployeeDepartmentAsync(
                employeeId,
                departmentId,
                updatedBy,
                updatedIP
            );
        }

        public async Task<bool> EmployeeExistsAsync(
            string email,
            string phoneNumber)
        {
            return await _repository.EmployeeExistsAsync(
                email,
                phoneNumber
            );
        }

        public async Task ClearAllEmployeesAsync()
        {
            await _repository.ClearAllEmployeesAsync();
        }

        public async Task<object> ImportExcelAsync(IFormFile file)
        {
            return await _repository.ImportExcelAsync(file);
        }
    }
}