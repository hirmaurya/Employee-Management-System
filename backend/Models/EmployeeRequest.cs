namespace EmployeeManagementAPI.Models
{
    public class EmployeeRequest
    {
        public string EmployeeName { get; set; }
        public string EmployeeEmail { get; set; }
        public string PhoneNumber { get; set; }
        public string DepartmentId { get; set; }
    }
}