namespace EmployeeManagementAPI.DTOs
{
    public class EmployeeRequestDto
    {
        public string EmployeeName { get; set; }
        public string EmployeeEmail { get; set; }
        public string PhoneNumber { get; set; }
        public string DepartmentId { get; set; }
    }
}