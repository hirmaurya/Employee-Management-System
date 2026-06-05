    using EmployeeManagementAPI.DTOs;
    using EmployeeManagementAPI.Interfaces;
    using Microsoft.AspNetCore.Http;
    using OfficeOpenXml;

    namespace EmployeeManagementAPI.Services
    {
        public class DepartmentService : IDepartmentService
        {
            private readonly IDepartmentRepository _repository;
            private readonly IEmployeeService _employeeService;

            public DepartmentService(
                IDepartmentRepository repository,
                IEmployeeService employeeService)
            {
                _repository = repository;
                _employeeService = employeeService;
            }

            public async Task<IEnumerable<DepartmentDto>> GetDepartmentsAsync()
            {
                return await _repository.GetDepartmentsAsync();
            }

        public async Task AddDepartmentAsync(
      string departmentName,
      string createdBy,
      string createdIP)
        {
            if (string.IsNullOrWhiteSpace(departmentName))
                throw new Exception("Department name required");

            // only alphabets + spaces
            if (!System.Text.RegularExpressions.Regex.IsMatch(departmentName, @"^[A-Za-z ]+$"))
                throw new Exception("Only alphabets allowed");

            var existingDepartments = await _repository.GetDepartmentsAsync();

            if (existingDepartments.Any(d =>
                d.DepartmentName.Trim().Equals(
                    departmentName.Trim(),
                    StringComparison.OrdinalIgnoreCase)))
            {
                throw new Exception("Duplicate department");
            }

            await _repository.AddDepartmentAsync(
                departmentName,
                createdBy,
                createdIP
            );
        }

        public async Task UpdateDepartmentAsync(
    string departmentId,
    string departmentName,
    string updatedBy,
    string updatedIP)
        {
            if (string.IsNullOrWhiteSpace(departmentName))
                throw new Exception("Department name required");

            if (!System.Text.RegularExpressions.Regex.IsMatch(departmentName, @"^[A-Za-z ]+$"))
                throw new Exception("Only alphabets allowed");

            await _repository.UpdateDepartmentAsync(
                departmentId,
                departmentName,
                updatedBy,
                updatedIP
            );
        }

        public async Task DeleteDepartmentAsync(
                string departmentId,
                string deletedBy,
                string deletedIP)
            {
                await _repository.DeleteDepartmentAsync(
                    departmentId,
                    deletedBy,
                    deletedIP
                );
            }

        public async Task<object> ImportDepartmentExcelAsync(IFormFile file)
        {
            if (file == null || file.Length == 0)
                throw new Exception("No file uploaded");

            var result = new ExcelImportResultDto();

            using var stream = new MemoryStream();
            await file.CopyToAsync(stream);

            ExcelPackage.License.SetNonCommercialPersonal("Yug");

            using var package = new ExcelPackage(stream);
            var worksheet = package.Workbook.Worksheets[0];

            if (worksheet == null)
                throw new Exception("Worksheet not found");

            int rowCount = worksheet.Dimension.Rows;

            var existingDepartments = (await _repository.GetDepartmentsAsync())
                .Select(d => d.DepartmentName.Trim().ToLower())
                .ToHashSet();

            for (int row = 2; row <= rowCount; row++)
            {
                string departmentName = worksheet.Cells[row, 1].Text.Trim();

                // Blank validation
                if (string.IsNullOrWhiteSpace(departmentName))
                {
                    result.InvalidRows.Add(new InvalidEmployeeRowDto
                    {
                        RowNumber = row,
                        DepartmentName = "",
                        ErrorMessage = "Department name required"
                    });

                    continue;
                }

                // Alphabet validation
                if (!System.Text.RegularExpressions.Regex.IsMatch(departmentName, @"^[A-Za-z ]+$"))
                {
                    result.InvalidRows.Add(new InvalidEmployeeRowDto
                    {
                        RowNumber = row,
                        DepartmentName = departmentName,
                        ErrorMessage = "Only alphabets allowed"
                    });

                    continue;
                }

                // Duplicate validation
                if (existingDepartments.Contains(departmentName.ToLower()))
                {
                    result.InvalidRows.Add(new InvalidEmployeeRowDto
                    {
                        RowNumber = row,
                        DepartmentName = departmentName,
                        ErrorMessage = "Duplicate department"
                    });

                    result.DuplicateCount++;
                    continue;
                }

                // Insert valid department
                await _repository.AddDepartmentAsync(
                    departmentName,
                    "ExcelImport",
                    "127.0.0.1"
                );

                existingDepartments.Add(departmentName.ToLower());

                result.InvalidRows.Add(new InvalidEmployeeRowDto
                {
                    RowNumber = row,
                    DepartmentName = departmentName,
                    ErrorMessage = "Inserted successfully"
                });

                result.InsertedCount++;
            }

            return result;
        }

        public async Task<byte[]> ExportDepartmentsAsync()
            {
                var departments = await _repository.GetDepartmentsAsync();

                ExcelPackage.License.SetNonCommercialPersonal("Yug");

                using var package = new ExcelPackage();

                var worksheet = package.Workbook.Worksheets.Add("Departments");

                worksheet.Cells[1, 1].Value = "Department ID";
                worksheet.Cells[1, 2].Value = "Department Name";
                worksheet.Cells[1, 3].Value = "Employee Name";

                int row = 2;

                foreach (var dept in departments)
                {
                    worksheet.Cells[row, 1].Value = dept.DepartmentId;
                    worksheet.Cells[row, 2].Value = dept.DepartmentName;
                    worksheet.Cells[row, 3].Value = dept.EmployeeName;
                    row++;
                }

                return package.GetAsByteArray();
            }

            public async Task ClearAllDepartmentsAsync(
                string deletedBy,
                string deletedIP)
            {
                await Task.CompletedTask;
            }
        }
    }