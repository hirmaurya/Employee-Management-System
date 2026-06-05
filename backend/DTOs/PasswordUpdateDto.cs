namespace EmployeeManagementAPI.DTOs
{
    public class PasswordUpdateDto
    {
        public int AdminId { get; set; }

        public string OldPassword { get; set; }

        public string NewPassword { get; set; }
    }
}