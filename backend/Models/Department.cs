namespace EmployeeManagementAPI.Models
{
    public class Department
    {
        public string DepartmentId { get; set; }
        public string DepartmentName { get; set; }
        public int? EmployeeId { get; set; }
        public string EmployeeName { get; set; }
    }
}