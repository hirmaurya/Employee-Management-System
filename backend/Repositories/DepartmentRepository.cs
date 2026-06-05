using Dapper;
using EmployeeManagementAPI.Data;
using EmployeeManagementAPI.DTOs;
using EmployeeManagementAPI.Interfaces;
using System.Data;

namespace EmployeeManagementAPI.Repositories
{
    public class DepartmentRepository : IDepartmentRepository
    {
        private readonly DbConnectionFactory _dbFactory;

        public DepartmentRepository(DbConnectionFactory dbFactory)
        {
            _dbFactory = dbFactory;
        }

        public async Task<IEnumerable<DepartmentDto>> GetDepartmentsAsync()
        {
            using var connection = _dbFactory.CreateConnection();

            return await connection.QueryAsync<DepartmentDto>(
                "sp_GetDepartments",
                commandType: CommandType.StoredProcedure
            );
        }

        public async Task AddDepartmentAsync(string departmentName, string createdBy, string createdIP)
        {
            using var connection = _dbFactory.CreateConnection();

            await connection.ExecuteAsync(
                "sp_AddDepartment",
                new
                {
                    DepartmentName = departmentName,
                    CreatedBy = createdBy,
                    CreatedIP = createdIP
                },
                commandType: CommandType.StoredProcedure
            );
        }

        public async Task UpdateDepartmentAsync(string departmentId, string departmentName, string updatedBy, string updatedIP)
        {
            using var connection = _dbFactory.CreateConnection();

            await connection.ExecuteAsync(
                "sp_UpdateDepartment",
                new
                {
                    DepartmentId = departmentId,
                    DepartmentName = departmentName,
                    UpdatedBy = updatedBy,
                    UpdatedIP = updatedIP
                },
                commandType: CommandType.StoredProcedure
            );
        }

        public async Task DeleteDepartmentAsync(string departmentId, string deletedBy, string deletedIP)
        {
            using var connection = _dbFactory.CreateConnection();

            await connection.ExecuteAsync(
                "sp_DeleteDepartment",
                new
                {
                    DepartmentId = departmentId,
                    DeletedBy = deletedBy,
                    DeletedIP = deletedIP
                },
                commandType: CommandType.StoredProcedure
            );
        }
    }
}