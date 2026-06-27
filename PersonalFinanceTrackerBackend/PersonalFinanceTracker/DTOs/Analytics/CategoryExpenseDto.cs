namespace PersonalFinanceTracker.DTOs.Analytics
{
    public class CategoryExpenseDto
    {
        public string Category { get; set; } = string.Empty;
        public decimal Amount { get; set; }
    }
}