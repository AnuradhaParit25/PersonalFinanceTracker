using PersonalFinanceTracker.DTOs.Settings;
using PersonalFinanceTracker.Models;
using PersonalFinanceTracker.DTOs.Settings;
using PersonalFinanceTracker.Models;

namespace PersonalFinanceTracker.Services.Interfaces
{
    public interface ISettingsService
    {
        Task<User?> GetProfileAsync(int userId);
        Task<bool> UpdateProfileAsync(int userId, UpdateProfileDto dto);
        Task<bool> ChangePasswordAsync(int userId, ChangePasswordDto dto);
    }
}