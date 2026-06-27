using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PersonalFinanceTracker.Data;
using System.Linq;

namespace PersonalFinanceTrackerI.Controllers
{
    [ApiController]
    [Route("api/report")]
    [Authorize]
    public class ReportController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ReportController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("summary/{userId}")]
        public IActionResult Summary(int userId)
        {
            var income = _context.Incomes.Where(x => x.UserId == userId).Sum(x => x.Amount);
            var expense = _context.Expenses.Where(x => x.UserId == userId).Sum(x => x.Amount);

            return Ok(new
            {
                TotalIncome = income,
                TotalExpense = expense,
                Balance = income - expense
            });
        }
    }
}
