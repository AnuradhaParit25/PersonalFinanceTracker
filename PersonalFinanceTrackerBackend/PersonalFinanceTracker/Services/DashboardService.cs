using Microsoft.EntityFrameworkCore;
using PersonalFinanceTracker.Data;
using PersonalFinanceTracker.DTOs.Dashboard;
using PersonalFinanceTracker.Services.Interfaces;
using PersonalFinanceTracker.Data;
using PersonalFinanceTracker.DTOs.Dashboard;
using PersonalFinanceTracker.Services.Interfaces;

namespace PersonalFinanceTracker.Services
{
    public class DashboardService : IDashboardService
    {
        private readonly ApplicationDbContext _context;

        public DashboardService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<DashboardSummaryDto> GetSummaryAsync(int userId)
        {
            var transactions = await _context.Transactions
                .Where(t => t.UserId == userId)
                .ToListAsync();

            var totalIncome = transactions
                .Where(t => t.Type == "Income")
                .Sum(t => t.Amount);

            var totalExpense = transactions
                .Where(t => t.Type == "Expense")
                .Sum(t => t.Amount);

            var recentTransactions = transactions
                .OrderByDescending(t => t.Date)
                .Take(5)
                .Select(t => new RecentTransactionDto
                {
                    Title = t.Title,
                    Category = t.Category,
                    Type = t.Type,
                    Amount = t.Amount,
                    Date = t.Date
                })
                .ToList();

            return new DashboardSummaryDto
            {
                TotalBalance = totalIncome - totalExpense,
                TotalIncome = totalIncome,
                TotalExpense = totalExpense,
                TotalTransactions = transactions.Count,
                RecentTransactions = recentTransactions
            };
        }
    }
}