using EmployeeManagementAPI.DTOs;
using Microsoft.AspNetCore.Http;

namespace EmployeeManagementAPI.Interfaces
{
    public interface IAdminRepository
    {
        Task<LoginResponseDto?> LoginAsync(string email, string password);
        Task<AdminProfileDto?> GetProfileAsync(int adminId);
        Task UpdateProfileAsync(AdminProfileDto dto);
        Task ChangePasswordAsync(PasswordUpdateDto dto);
        Task<string> UploadProfileImageAsync(int adminId, IFormFile file);
    }
}