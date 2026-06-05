namespace EmployeeManagementAPI.DTOs
{
    public class ExcelImportResultDto
    {
        public int InsertedCount { get; set; }

        public int DuplicateCount { get; set; }

        public List<InvalidEmployeeRowDto> InvalidRows { get; set; }
            = new List<InvalidEmployeeRowDto>();
    }

    public class InvalidEmployeeRowDto
    {
        public int RowNumber { get; set; }

        public string EmployeeName { get; set; }

        public string EmployeeEmail { get; set; }

        public string PhoneNumber { get; set; }

        public string DepartmentName { get; set; }

        public string ErrorMessage { get; set; }
    }
}