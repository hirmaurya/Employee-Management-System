using Microsoft.AspNetCore.Authorization;
using EmployeeManagementAPI.DTOs;
using EmployeeManagementAPI.Interfaces;
using EmployeeManagementAPI.Models;
using Microsoft.AspNetCore.Mvc;
using OfficeOpenXml;

namespace EmployeeManagementAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class EmployeeController : ControllerBase
    {
        private readonly IEmployeeService _employeeService;
        private readonly IDepartmentService _departmentService;

        public EmployeeController(
            IEmployeeService employeeService,
            IDepartmentService departmentService)
        {
            _employeeService = employeeService;
            _departmentService = departmentService;
        }

        [AllowAnonymous]
        [HttpGet("GetEmployees")]
        public async Task<IActionResult> GetEmployees()
        {
            var employees = await _employeeService.GetEmployeesAsync();
            return Ok(employees);
        }

        [Authorize(Roles = "Super Administrator,HR Admin")]
        [HttpPost("AddEmployee")]
        public async Task<IActionResult> AddEmployee(
            [FromBody] EmployeeRequest employee
        )
        {
            await _employeeService.AddEmployeeAsync(
                employee.EmployeeName,
                employee.EmployeeEmail,
                employee.PhoneNumber,
                employee.DepartmentId,
                "Admin",
                "127.0.0.1"
            );

            return Ok("Employee added successfully");
        }

        [Authorize(Roles = "Super Administrator")]
        [HttpPut("UpdateEmployee/{employeeId}")]
        public async Task<IActionResult> UpdateEmployee(
            int employeeId,
            [FromBody] EmployeeRequest employee
        )
        {
            await _employeeService.UpdateEmployeeAsync(
                employeeId,
                employee.EmployeeName,
                employee.EmployeeEmail,
                employee.PhoneNumber,
                employee.DepartmentId,
                "Admin",
                "127.0.0.1"
            );

            return Ok("Employee updated successfully");
        }

        [Authorize(Roles = "Super Administrator")]
        [HttpDelete("DeleteEmployee/{employeeId}")]
        public async Task<IActionResult> DeleteEmployee(int employeeId)
        {
            await _employeeService.DeleteEmployeeAsync(
                employeeId,
                "Admin",
                "127.0.0.1"
            );

            return Ok("Employee deleted successfully");
        }

        [Authorize(Roles = "Super Administrator")]
        [HttpDelete("ClearAllEmployees")]
        public async Task<IActionResult> ClearAllEmployees()
        {
            await _employeeService.ClearAllEmployeesAsync();

            return Ok("All employee data cleared successfully");
        }

        [Authorize(Roles = "Super Administrator,HR Admin")]
        [HttpPut("ChangeDepartment")]
        public async Task<IActionResult> ChangeDepartment(
            int employeeId,
            string departmentId
        )
        {
            await _employeeService.ChangeEmployeeDepartmentAsync(
                employeeId,
                departmentId,
                "Admin",
                "127.0.0.1"
            );

            return Ok("Department changed successfully");
        }

        [Authorize]
        [HttpGet("ExportEmployees")]
        public IActionResult ExportEmployees()
        {
            try
            {
                ExcelPackage.License.SetNonCommercialPersonal("Yug");

                using var package = new ExcelPackage();
                var worksheet =
                    package.Workbook.Worksheets.Add("Employees_Template");

                worksheet.Cells[1, 1].Value = "Employee Name";
                worksheet.Cells[1, 2].Value = "Employee Email";
                worksheet.Cells[1, 3].Value = "Phone Number";
                worksheet.Cells[1, 4].Value = "Department Name";

                worksheet.Cells[1, 1, 1, 4].Style.Font.Bold = true;
                worksheet.Cells.AutoFitColumns();

                var fileBytes = package.GetAsByteArray();

                return File(
                    fileBytes,
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                    "Employee_Import_Template.xlsx"
                );
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [Authorize(Roles = "Super Administrator,HR Admin")]
        [HttpPost("ImportExcel")]
        public async Task<IActionResult> ImportExcel(IFormFile file)
        {
            try
            {
                if (file == null || file.Length == 0)
                    return BadRequest("No file uploaded");

                var result = await _employeeService.ImportExcelAsync(file);

                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }
    }
}