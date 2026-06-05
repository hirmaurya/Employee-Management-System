namespace EmployeeManagementAPI.Models
{
    public class Employee
    {
        public int EmployeeId { get; set; }
        public string EmployeeName { get; set; } = string.Empty;
        public string EmployeeEmail { get; set; } = string.Empty;
        public string DepartmentId { get; set; } = string.Empty;

        public string CreatedBy { get; set; } = string.Empty;
        public DateTime CreatedDate { get; set; }
        public string CreatedIP { get; set; } = string.Empty;

        public string? UpdatedBy { get; set; }
        public DateTime? UpdatedDate { get; set; }
        public string? UpdatedIP { get; set; }

        public string? DeletedBy { get; set; }
        public DateTime? DeletedDate { get; set; }
        public string? DeletedIP { get; set; }

        public bool IsDeleted { get; set; }
    }
}