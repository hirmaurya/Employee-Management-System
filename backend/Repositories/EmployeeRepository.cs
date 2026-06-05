using Dapper;
using EmployeeManagementAPI.Data;
using EmployeeManagementAPI.DTOs;
using EmployeeManagementAPI.Interfaces;
using Microsoft.AspNetCore.Http;
using OfficeOpenXml;
using System.Data;

namespace EmployeeManagementAPI.Repositories
{
    public class EmployeeRepository : IEmployeeRepository
    {
        private readonly DbConnectionFactory _dbFactory;

        public EmployeeRepository(DbConnectionFactory dbFactory)
        {
            _dbFactory = dbFactory;
        }

        public async Task<IEnumerable<EmployeeDto>> GetEmployeesAsync()
        {
            using var connection = _dbFactory.CreateConnection();

            return await connection.QueryAsync<EmployeeDto>(
                "sp_GetEmployees",
                commandType: CommandType.StoredProcedure
            );
        }

        public async Task AddEmployeeAsync(
            string employeeName,
            string employeeEmail,
            string phoneNumber,
            string departmentId,
            string createdBy,
            string createdIP)
        {
            using var connection = _dbFactory.CreateConnection();

            await connection.ExecuteAsync(
                "sp_AddEmployee",
                new
                {
                    EmployeeName = employeeName,
                    EmployeeEmail = employeeEmail,
                    PhoneNumber = phoneNumber,
                    DepartmentId = departmentId,
                    CreatedBy = createdBy,
                    CreatedIP = createdIP
                },
                commandType: CommandType.StoredProcedure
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
            using var connection = _dbFactory.CreateConnection();

            await connection.ExecuteAsync(
                "sp_UpdateEmployee",
                new
                {
                    EmployeeId = employeeId,
                    EmployeeName = employeeName,
                    EmployeeEmail = employeeEmail,
                    PhoneNumber = phoneNumber,
                    DepartmentId = departmentId,
                    UpdatedBy = updatedBy,
                    UpdatedIP = updatedIP
                },
                commandType: CommandType.StoredProcedure
            );
        }

        public async Task DeleteEmployeeAsync(
            int employeeId,
            string deletedBy,
            string deletedIP)
        {
            using var connection = _dbFactory.CreateConnection();

            await connection.ExecuteAsync(
                "sp_DeleteEmployee",
                new
                {
                    EmployeeId = employeeId,
                    DeletedBy = deletedBy,
                    DeletedIP = deletedIP
                },
                commandType: CommandType.StoredProcedure
            );
        }

        public async Task ChangeEmployeeDepartmentAsync(
            int employeeId,
            string departmentId,
            string updatedBy,
            string updatedIP)
        {
            using var connection = _dbFactory.CreateConnection();

            await connection.ExecuteAsync(
                "sp_ChangeEmployeeDepartment",
                new
                {
                    EmployeeId = employeeId,
                    DepartmentId = departmentId,
                    UpdatedBy = updatedBy,
                    UpdatedIP = updatedIP
                },
                commandType: CommandType.StoredProcedure
            );
        }

        public async Task<bool> EmployeeExistsAsync(string email, string phoneNumber)
        {
            using var connection = _dbFactory.CreateConnection();

            var count = await connection.ExecuteScalarAsync<int>(
                @"SELECT COUNT(*)
          FROM Employees
          WHERE ISNULL(EmployeeEmail, '') = @Email
             OR ISNULL(PhoneNumber, '') = @PhoneNumber",
                new
                {
                    Email = email?.Trim().ToLower(),
                    PhoneNumber = phoneNumber?.Trim()
                }
            );

            return count > 0;
        }

        public async Task ClearAllEmployeesAsync()
        {
            using var connection = _dbFactory.CreateConnection();

            await connection.ExecuteAsync("DELETE FROM Employees");
        }

        public async Task<object> ImportExcelAsync(IFormFile file)
        {
            if (file == null || file.Length == 0)
                throw new Exception("No file uploaded");

            var result = new ExcelImportResultDto();

            using var connection = _dbFactory.CreateConnection();

            using var stream = new MemoryStream();
            await file.CopyToAsync(stream);

            ExcelPackage.License.SetNonCommercialPersonal("Yug");

            using var package = new ExcelPackage(stream);
            var worksheet = package.Workbook.Worksheets[0];

            if (worksheet == null)
                throw new Exception("Worksheet not found");

            int rowCount = worksheet.Dimension.Rows;

            var importedEmails = new HashSet<string>();
            var importedPhones = new HashSet<string>();

            var departments = (await connection.QueryAsync<dynamic>(
                @"SELECT DepartmentId, DepartmentName
          FROM Departments
          WHERE IsDeleted = 0"
            )).ToList();

            for (int row = 2; row <= rowCount; row++)
            {
                string employeeName = worksheet.Cells[row, 1].Text.Trim();
                string employeeEmail = worksheet.Cells[row, 2].Text.Trim().ToLower();
                string phoneNumber = worksheet.Cells[row, 3].Text.Trim().Replace(" ", "");
                string departmentName = CleanText(worksheet.Cells[row, 4].Text);

                if (
                    string.IsNullOrWhiteSpace(employeeName) &&
                    string.IsNullOrWhiteSpace(employeeEmail) &&
                    string.IsNullOrWhiteSpace(phoneNumber)
                )
                {
                    continue;
                }

                string? departmentId = null;

                foreach (var dept in departments)
                {
                    if (CleanText(dept.DepartmentName) == departmentName)
                    {
                        departmentId = dept.DepartmentId;
                        break;
                    }
                }

                if (string.IsNullOrEmpty(departmentId))
                {
                    result.InvalidRows.Add(new InvalidEmployeeRowDto
                    {
                        RowNumber = row,
                        EmployeeName = employeeName,
                        EmployeeEmail = employeeEmail,
                        PhoneNumber = phoneNumber,
                        DepartmentName = worksheet.Cells[row, 4].Text,
                        ErrorMessage = "Department not found"
                    });

                    continue;
                }

                var exists = await connection.ExecuteScalarAsync<int>(
                    @"SELECT COUNT(*)
              FROM Employees
              WHERE EmployeeEmail = @Email
                 OR PhoneNumber = @Phone",
                    new
                    {
                        Email = employeeEmail,
                        Phone = phoneNumber
                    }
                );

                if (
                    exists > 0 ||
                    importedEmails.Contains(employeeEmail) ||
                    importedPhones.Contains(phoneNumber)
                )
                {
                    result.DuplicateCount++;
                    continue;
                }

                await AddEmployeeAsync(
                    employeeName,
                    employeeEmail,
                    phoneNumber,
                    departmentId,
                    "ExcelImport",
                    "127.0.0.1"
                );

                importedEmails.Add(employeeEmail);
                importedPhones.Add(phoneNumber);

                result.InsertedCount++;
            }

            return result;
        }
        private string CleanText(string text)
        {
            if (string.IsNullOrWhiteSpace(text))
                return "";

            return text
                .Replace('\u00A0', ' ')
                .Replace("\r", "")
                .Replace("\n", "")
                .Replace("\t", "")
                .Trim()
                .ToLower();
        }
        
    }
}