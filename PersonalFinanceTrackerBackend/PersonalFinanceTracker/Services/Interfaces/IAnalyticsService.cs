using PersonalFinanceTracker.DTOs.Analytics;

namespace PersonalFinanceTracker.Services.Interfaces
{
    public interface IAnalyticsService
    {
        Task<AnalyticsSummaryDto> GetAnalyticsAsync(int userId, int? month, int? year);
    }
}