using PersonalFinanceTracker.DTOs.Dashboard;
using PersonalFinanceTracker.DTOs.Dashboard;

namespace PersonalFinanceTracker.Services.Interfaces
{
    public interface IDashboardService
    {
        Task<DashboardSummaryDto> GetSummaryAsync(int userId);
    }
}