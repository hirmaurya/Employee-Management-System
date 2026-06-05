using EmployeeManagementAPI.DTOs;
using EmployeeManagementAPI.Interfaces;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;

using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace EmployeeManagementAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AdminController : ControllerBase
    {
        private readonly IAdminRepository _repository;
        private readonly IConfiguration _configuration;

        public AdminController(
            IAdminRepository repository,
            IConfiguration configuration
        )
        {
            _repository = repository;
            _configuration = configuration;
        }
        [AllowAnonymous]
        [HttpPost("Login")]
        public async Task<IActionResult> Login(AdminLoginDto dto)
        {
            var admin = await _repository.LoginAsync(
                dto.Email,
                dto.Password
            );

            if (admin == null)
                return Unauthorized("Invalid credentials");

            var claims = new[]
  {
    new Claim(
        ClaimTypes.NameIdentifier,
        admin.Admin.AdminId.ToString()
    ),

    new Claim(
        ClaimTypes.Name,
        admin.Admin.AdminName
    ),

    new Claim(
        ClaimTypes.Email,
        admin.Admin.Email
    ),

    new Claim(
        ClaimTypes.Role,
        admin.Admin.Role
    )
};

            var key = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(
                    _configuration["Jwt:Key"]!
                )
            );

            var creds = new SigningCredentials(
                key,
                SecurityAlgorithms.HmacSha256
            );

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"],
                audience: _configuration["Jwt:Audience"],
                claims: claims,
                expires: DateTime.Now.AddHours(8),
                signingCredentials: creds
            );

            var jwtToken =
                new JwtSecurityTokenHandler()
                .WriteToken(token);

            return Ok(new
            {
                token = jwtToken,
                admin = admin
            });
        }

        [Authorize]
        [HttpGet("Profile/{adminId}")]
        public async Task<IActionResult> GetProfile(int adminId)
        {
            var profile = await _repository.GetProfileAsync(adminId);

            if (profile == null)
                return NotFound();

            return Ok(profile);
        }

        [Authorize]
        [HttpPut("UpdateProfile")]
        public async Task<IActionResult> UpdateProfile(AdminProfileDto dto)
        {
            await _repository.UpdateProfileAsync(dto);

            return Ok("Profile updated");
        }
       

        [Authorize]
        [HttpPut("ChangePassword")]
        public async Task<IActionResult> ChangePassword(PasswordUpdateDto dto)
        {
            try
            {
                await _repository.ChangePasswordAsync(dto);

                return Ok("Password changed");
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [Authorize]
        [HttpPost("UploadProfileImage/{adminId}")]
        public async Task<IActionResult> UploadProfileImage(
            int adminId,
            IFormFile file
        )
        {
            var path = await _repository.UploadProfileImageAsync(
                adminId,
                file
            );

            return Ok(path);
        }
    }
}