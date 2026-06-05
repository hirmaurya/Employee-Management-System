namespace EmployeeManagementAPI.DTOs
{
    public class AdminProfileDto
    {
        public int AdminId { get; set; }
        public string AdminName { get; set; }
        public string Email { get; set; }
        public string PhoneNumber { get; set; }
        public string Role { get; set; }
        public string ProfileImage { get; set; }
    }
}