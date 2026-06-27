using Microsoft.AspNetCore.Mvc;
using PersonalFinanceTracker.Data;
using PersonalFinanceTracker.Models;
using PersonalFinanceTracker.Services.Interfaces;

namespace PersonalFinanceTracker.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ExpenseController : ControllerBase
    {
        private readonly IAlertService _alertService;
        private readonly ApplicationDbContext _context;

        public ExpenseController(ApplicationDbContext context, IAlertService alertService)
        {
            _context = context;
            _alertService = alertService;
        }

        [HttpPost("add")]
        public async Task<IActionResult> AddExpense([FromBody] Expense expense)
        {
            if (expense == null)
            {
                return BadRequest("Expense data is required.");
            }

            _context.Expenses.Add(expense);
            await _context.SaveChangesAsync();

            await _alertService.CheckExpenseAlert(expense.UserId, "user@gmail.com");

            return Ok(new
            {
                message = "Expense added successfully."
            });
        }
    }
}