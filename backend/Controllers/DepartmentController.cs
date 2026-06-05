using EmployeeManagementAPI.DTOs;
using EmployeeManagementAPI.Interfaces;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using OfficeOpenXml;

namespace EmployeeManagementAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class DepartmentController : ControllerBase
    {
        private readonly IDepartmentService _service;
        private readonly IEmployeeService _employeeService;

        public DepartmentController(
            IDepartmentService service,
            IEmployeeService employeeService)
        {
            _service = service;
            _employeeService = employeeService;
        }

        [AllowAnonymous]
        [HttpGet]
        public async Task<IActionResult> GetDepartments()
        {
            var departments = await _service.GetDepartmentsAsync();
            return Ok(departments);
        }

        [Authorize(Roles = "Super Administrator")]
        [HttpPost]
        public async Task<IActionResult> AddDepartment([FromBody] DepartmentDto dto)
        {
            try
            {
                await _service.AddDepartmentAsync(
                    dto.DepartmentName,
                    "Admin",
                    "127.0.0.1"
                );

                return Ok("Department added successfully.");
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [Authorize(Roles = "Super Administrator")]
        [HttpPut]
        public async Task<IActionResult> UpdateDepartment(
            string departmentId,
            string departmentName)
        {
            try
            {
                await _service.UpdateDepartmentAsync(
                    departmentId,
                    departmentName,
                    "Admin",
                    "127.0.0.1"
                );

                return Ok("Department updated successfully.");
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [Authorize(Roles = "Super Administrator")]
        [HttpDelete("{departmentId}")]
        public async Task<IActionResult> DeleteDepartment(string departmentId)
        {
            await _service.DeleteDepartmentAsync(
                departmentId,
                "Admin",
                "127.0.0.1"
            );

            return Ok("Department deleted successfully.");
        }

        [Authorize(Roles = "Super Administrator")]
        [HttpPost("ImportExcel")]
        public async Task<IActionResult> ImportExcel(IFormFile file)
        {
            try
            {
                if (file == null || file.Length == 0)
                    return BadRequest("No file uploaded");

                var result = await _service.ImportDepartmentExcelAsync(file);

                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [Authorize]
        [HttpGet("ExportDepartments")]
        public IActionResult ExportDepartments()
        {
            try
            {
                ExcelPackage.License.SetNonCommercialPersonal("Yug");

                using var package = new ExcelPackage();
                var worksheet = package.Workbook.Worksheets.Add("Departments_Template");

                worksheet.Cells[1, 1].Value = "Department Name";

                worksheet.Cells[1, 1].Style.Font.Bold = true;
                worksheet.Cells.AutoFitColumns();

                var fileBytes = package.GetAsByteArray();

                return File(
                    fileBytes,
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                    "Department_Import_Template.xlsx"
                );
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [Authorize(Roles = "Super Administrator")]
        [HttpDelete("ClearAllDepartments")]
        public async Task<IActionResult> ClearAllDepartments()
        {
            await _service.ClearAllDepartmentsAsync(
                "Admin",
                "127.0.0.1"
            );

            return Ok("All department data cleared successfully.");
        }
    }
}