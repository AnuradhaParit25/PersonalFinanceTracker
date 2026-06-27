using System;
using System.Linq;
using System.Threading.Tasks;
using PersonalFinanceTracker.Data;
using PersonalFinanceTracker.Services.Interfaces;

namespace PersonalFinanceTracker.Services
{
    public class AlertService : IAlertService
    {
        private readonly ApplicationDbContext _context;
        private readonly IEmailService _emailService;

        public AlertService(ApplicationDbContext context, IEmailService emailService)
        {
            _context = context;
            _emailService = emailService;
        }

        public async Task<bool> CheckExpenseAlert(int userId, string userEmail)
        {
            if (string.IsNullOrWhiteSpace(userEmail))
                return false;

            var currentMonth = DateTime.Now.Month;
            var currentYear = DateTime.Now.Year;

            var totalIncome = _context.Transactions
                .Where(t => t.UserId == userId &&
                            t.Type == "Income" &&
                            t.Date.Month == currentMonth &&
                            t.Date.Year == currentYear)
                .Sum(t => (decimal?)t.Amount) ?? 0;

            var totalExpense = _context.Transactions
                .Where(t => t.UserId == userId &&
                            t.Type == "Expense" &&
                            t.Date.Month == currentMonth &&
                            t.Date.Year == currentYear)
                .Sum(t => (decimal?)t.Amount) ?? 0;

            if (totalIncome <= 0)
                return false;

            var ratio = (totalExpense / totalIncome) * 100;

            string subject;
            string body;

            if (ratio >= 100)
            {
                subject = "Expense Alert - Overspending!";
                body = $"Your expenses have exceeded your income.<br/>" +
                       $"Income: ₹{totalIncome}<br/>" +
                       $"Expense: ₹{totalExpense}<br/>" +
                       $"Balance: ₹{totalIncome - totalExpense}";
            }
            else if (ratio >= 80)
            {
                subject = "Warning - High Expenses";
                body = $"Your expenses reached {ratio:F2}% of income.<br/>" +
                       $"Income: ₹{totalIncome}<br/>" +
                       $"Expense: ₹{totalExpense}";
            }
            else
            {
                return false;
            }

            await _emailService.SendEmailAsync(userEmail, subject, body);
            return true;
        }

        public async Task CheckBudgetAndSendAlertAsync(int userId)
        {
            var totalExpenses = _context.Transactions
                .Where(t => t.UserId == userId && t.Type == "Expense")
                .Sum(t => (decimal?)t.Amount) ?? 0;

            var budget = _context.Budgets
                .Where(b => b.UserId == userId)
                .Select(b => (decimal?)b.LimitAmount)
                .FirstOrDefault() ?? 0;

            if (budget <= 0)
                return;

            if (totalExpenses > budget)
            {
                var userEmail = _context.Users
                    .Where(u => u.Id == userId)
                    .Select(u => u.Email)
                    .FirstOrDefault();

                if (!string.IsNullOrWhiteSpace(userEmail))
                {
                    var subject = "Budget Alert!";
                    var body = $"Hi! Your total expenses ({totalExpenses:C}) have exceeded your budget ({budget:C}). Please review your spending.";

                    await _emailService.SendEmailAsync(userEmail, subject, body);
                }
            }
        }
    }
}