namespace PersonalFinanceTracker.DTOs.Analytics
{
    public class AnalyticsSummaryDto
    {
        public decimal TotalIncome { get; set; }
        public decimal TotalExpense { get; set; }
        public Dictionary<string, decimal> ExpenseByCategory { get; set; } = new();
        public Dictionary<string, decimal> MonthlyIncome { get; set; } = new();
        public Dictionary<string, decimal> MonthlyExpense { get; set; } = new();
    }
}