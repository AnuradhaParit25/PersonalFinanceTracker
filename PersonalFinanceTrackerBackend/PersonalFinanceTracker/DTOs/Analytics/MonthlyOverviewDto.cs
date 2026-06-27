namespace PersonalFinanceTracker.DTOs.Analytics
{
    public class MonthlyOverviewDto
    {
        public string Month { get; set; } = string.Empty;
        public decimal Income { get; set; }
        public decimal Expense { get; set; }
    }
}