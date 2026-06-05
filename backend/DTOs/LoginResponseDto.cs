namespace EmployeeManagementAPI.DTOs
{
    public class LoginResponseDto
    {
        public string Token { get; set; } = string.Empty;

        public AdminProfileDto Admin { get; set; } = new();
    }
}