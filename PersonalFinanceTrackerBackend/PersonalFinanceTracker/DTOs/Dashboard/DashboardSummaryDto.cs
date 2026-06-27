namespace PersonalFinanceTracker.DTOs.Dashboard
{
    public class DashboardSummaryDto
    {
        public decimal TotalBalance { get; set; }
        public decimal TotalIncome { get; set; }
        public decimal TotalExpense { get; set; }
        public int TotalTransactions { get; set; }
        public List<RecentTransactionDto> RecentTransactions { get; set; } = new();
    }
}