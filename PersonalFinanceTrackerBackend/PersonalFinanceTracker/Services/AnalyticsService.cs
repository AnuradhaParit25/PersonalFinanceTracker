using Microsoft.EntityFrameworkCore;
using PersonalFinanceTracker.Data;
using PersonalFinanceTracker.DTOs.Analytics;
using PersonalFinanceTracker.Services.Interfaces;

namespace PersonalFinanceTracker.Services
{
    public class AnalyticsService : IAnalyticsService
    {
        private readonly ApplicationDbContext _context;

        public AnalyticsService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<AnalyticsSummaryDto> GetAnalyticsAsync(int userId, int? month, int? year)
        {
            var query = _context.Transactions
                .Where(t => t.UserId == userId);

            if (month.HasValue)
            {
                query = query.Where(t => t.Date.Month == month.Value);
            }

            if (year.HasValue)
            {
                query = query.Where(t => t.Date.Year == year.Value);
            }

            var transactions = await query.ToListAsync();

            var totalIncome = transactions
                .Where(t => t.Type == "Income")
                .Sum(t => t.Amount);

            var totalExpense = transactions
                .Where(t => t.Type == "Expense")
                .Sum(t => t.Amount);

            var expenseByCategory = transactions
                .Where(t => t.Type == "Expense")
                .GroupBy(t => t.Category)
                .ToDictionary(g => g.Key, g => g.Sum(x => x.Amount));

            var monthlyIncome = transactions
                .Where(t => t.Type == "Income")
                .GroupBy(t => t.Date.ToString("yyyy-MM"))
                .ToDictionary(g => g.Key, g => g.Sum(x => x.Amount));

            var monthlyExpense = transactions
                .Where(t => t.Type == "Expense")
                .GroupBy(t => t.Date.ToString("yyyy-MM"))
                .ToDictionary(g => g.Key, g => g.Sum(x => x.Amount));

            return new AnalyticsSummaryDto
            {
                TotalIncome = totalIncome,
                TotalExpense = totalExpense,
                ExpenseByCategory = expenseByCategory,
                MonthlyIncome = monthlyIncome,
                MonthlyExpense = monthlyExpense
            };
        }
    }
}