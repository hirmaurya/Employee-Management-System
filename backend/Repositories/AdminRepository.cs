using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Dapper;
using EmployeeManagementAPI.Data;
using EmployeeManagementAPI.DTOs;
using EmployeeManagementAPI.Interfaces;
using Microsoft.AspNetCore.Http;

namespace EmployeeManagementAPI.Repositories
{
    public class AdminRepository : IAdminRepository
    {
        private readonly DbConnectionFactory _dbFactory;
        private readonly IConfiguration _configuration;

        public AdminRepository(
    DbConnectionFactory dbFactory,
    IConfiguration configuration
)
        {
            _dbFactory = dbFactory;
            _configuration = configuration;
        }

        public async Task<LoginResponseDto?> LoginAsync(
       string email,
       string password
   )
        {
            using var connection = _dbFactory.CreateConnection();

            var result =
                await connection.QueryFirstOrDefaultAsync<dynamic>(
                    @"SELECT
                AdminId,
                AdminName,
                Email,
                PhoneNumber,
                Role,
                ProfileImage,
                PasswordHash
              FROM Admins
              WHERE Email = @Email
              AND IsActive = 1",
                    new
                    {
                        Email = email
                    }
                );

            if (result == null)
                return null;

            bool valid =
                BCrypt.Net.BCrypt.Verify(
                    password,
                    result.PasswordHash
                );

            if (!valid)
                return null;

            return new LoginResponseDto
            {
                Admin = new AdminProfileDto
                {
                    AdminId = result.AdminId,
                    AdminName = result.AdminName,
                    Email = result.Email,
                    PhoneNumber = result.PhoneNumber,
                    Role = result.Role,
                    ProfileImage = result.ProfileImage
                }
            };
        }
        public async Task<AdminProfileDto?> GetProfileAsync(int adminId)
        {
            using var connection = _dbFactory.CreateConnection();

            return await connection.QueryFirstOrDefaultAsync<AdminProfileDto>(
                @"SELECT
                    AdminId,
                    AdminName,
                    Email,
                    PhoneNumber,
                    Role,
                    ProfileImage
                  FROM Admins
                  WHERE AdminId = @AdminId",
                new
                {
                    AdminId = adminId
                }
            );
        }

        public async Task UpdateProfileAsync(AdminProfileDto dto)
        {
            using var connection = _dbFactory.CreateConnection();

            await connection.ExecuteAsync(
                @"UPDATE Admins
                  SET
                    AdminName = @AdminName,
                    Email = @Email,
                    PhoneNumber = @PhoneNumber
                  WHERE AdminId = @AdminId",
                dto
            );
        }

        public async Task ChangePasswordAsync(
    PasswordUpdateDto dto
)
        {
            using var connection = _dbFactory.CreateConnection();

            var storedHash =
                await connection.ExecuteScalarAsync<string>(
                    @"SELECT PasswordHash
              FROM Admins
              WHERE AdminId = @AdminId",
                    new
                    {
                        dto.AdminId
                    }
                );

            if (storedHash == null)
                throw new Exception("Admin not found");

            bool valid =
                BCrypt.Net.BCrypt.Verify(
                    dto.OldPassword,
                    storedHash
                );

            if (!valid)
                throw new Exception(
                    "Old password is incorrect"
                );

            var newHash =
                BCrypt.Net.BCrypt.HashPassword(
                    dto.NewPassword
                );

            await connection.ExecuteAsync(
                @"UPDATE Admins
          SET PasswordHash = @PasswordHash
          WHERE AdminId = @AdminId",
                new
                {
                    dto.AdminId,
                    PasswordHash = newHash
                }
            );
        }

        public async Task<string> UploadProfileImageAsync(int adminId, IFormFile file)
        {
            if (file == null || file.Length == 0)
                throw new Exception("No image uploaded");

            var webRootPath = Path.Combine(
                AppContext.BaseDirectory,
                "wwwroot",
                "profile-images"
            );

            if (!Directory.Exists(webRootPath))
                Directory.CreateDirectory(webRootPath);

            var fileName =
                Guid.NewGuid().ToString() +
                Path.GetExtension(file.FileName);

            var fullPath = Path.Combine(webRootPath, fileName);

            using (var stream = new FileStream(fullPath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            var imagePath = "/profile-images/" + fileName;

            using var connection = _dbFactory.CreateConnection();

            await connection.ExecuteAsync(
                @"UPDATE Admins
                  SET ProfileImage = @ProfileImage
                  WHERE AdminId = @AdminId",
                new
                {
                    AdminId = adminId,
                    ProfileImage = imagePath
                }
            );

            return imagePath;
        }
    }
}