using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PersonalFinanceTracker.DTOs.Settings;
using PersonalFinanceTracker.Services.Interfaces;
using PersonalFinanceTracker.DTOs.Settings;
using PersonalFinanceTracker.Services.Interfaces;
using System.Security.Claims;

namespace PersonalFinanceTracker.Controllers
{
    [ApiController]
    [Authorize]
    [Route("api/[controller]")]
    public class SettingsController : ControllerBase
    {
        private readonly ISettingsService _settingsService;

        public SettingsController(ISettingsService settingsService)
        {
            _settingsService = settingsService;
        }

        private int GetUserId()
        {
            return int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        }

        [HttpGet("profile")]
        public async Task<IActionResult> GetProfile()
        {
            var user = await _settingsService.GetProfileAsync(GetUserId());
            if (user == null) return NotFound();

            return Ok(new
            {
                user.FullName,
                user.Email
            });
        }

        [HttpPut("profile")]
        public async Task<IActionResult> UpdateProfile(UpdateProfileDto dto)
        {
            var updated = await _settingsService.UpdateProfileAsync(GetUserId(), dto);
            if (!updated) return NotFound();

            return Ok(new { message = "Profile updated successfully." });
        }

        [HttpPut("change-password")]
        public async Task<IActionResult> ChangePassword(ChangePasswordDto dto)
        {
            var changed = await _settingsService.ChangePasswordAsync(GetUserId(), dto);
            if (!changed) return BadRequest(new { message = "Current password is incorrect." });

            return Ok(new { message = "Password changed successfully." });
        }
    }
}