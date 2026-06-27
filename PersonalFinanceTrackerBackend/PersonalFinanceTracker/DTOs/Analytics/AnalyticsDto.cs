namespace PersonalFinanceTracker.DTOs.Analytics
{
    public class AnalyticsDto
    {
        public List<CategoryExpenseDto> CategoryExpenses { get; set; } = new();
        public List<MonthlyOverviewDto> MonthlyOverview { get; set; } = new();
    }
}