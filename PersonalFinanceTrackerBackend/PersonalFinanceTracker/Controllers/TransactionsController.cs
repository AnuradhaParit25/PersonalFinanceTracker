using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PersonalFinanceTracker.Data;
using PersonalFinanceTracker.DTOs.Transactions;
using PersonalFinanceTracker.Services.Interfaces;
using System.Security.Claims;

namespace PersonalFinanceTracker.Controllers
{
    [ApiController]
    [Authorize]
    [Route("api/[controller]")]
    public class TransactionsController : ControllerBase
    {
        private readonly ITransactionService _transactionService;
        private readonly IAlertService _alertService;
        private readonly ApplicationDbContext _context;

        public TransactionsController(
            ITransactionService transactionService,
            IAlertService alertService,
            ApplicationDbContext context)
        {
            _transactionService = transactionService;
            _alertService = alertService;
            _context = context;
        }

        private int GetUserId()
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (string.IsNullOrWhiteSpace(userIdClaim))
                throw new UnauthorizedAccessException("UserId not found in token.");

            return int.Parse(userIdClaim);
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var result = await _transactionService.GetAllAsync(GetUserId());
            return Ok(result);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _transactionService.GetByIdAsync(id, GetUserId());

            if (result == null)
                return NotFound();

            return Ok(result);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateTransactionDto dto)
        {
            if (dto == null)
                return BadRequest("Transaction data is required.");

            var userId = GetUserId();
            var result = await _transactionService.CreateAsync(dto, userId);

            string alertMessage = "";

            if (!string.IsNullOrWhiteSpace(dto.Type) &&
                dto.Type.Equals("Expense", StringComparison.OrdinalIgnoreCase))
            {
                var userEmail = _context.Users
                    .Where(u => u.Id == userId)
                    .Select(u => u.Email)
                    .FirstOrDefault();

                if (!string.IsNullOrWhiteSpace(userEmail))
                {
                    await _alertService.CheckExpenseAlert(userId, userEmail);
                    alertMessage = "Expense alert check completed.";
                }
                else
                {
                    alertMessage = "User email not found.";
                }
            }
            else
            {
                alertMessage = "No expense alert needed for this transaction.";
            }

            return Ok(new
            {
                message = "Transaction created successfully.",
                alert = alertMessage,
                data = result
            });
        }
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateTransactionDto dto)
        {
            if (dto == null)
                return BadRequest("Transaction data is required.");

            var result = await _transactionService.UpdateAsync(id, dto, GetUserId());

            if (!result)
                return NotFound();

            return Ok(new { message = "Transaction updated successfully." });
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _transactionService.DeleteAsync(id, GetUserId());

            if (!result)
                return NotFound();

            return Ok(new { message = "Transaction deleted successfully." });
        }
    }
}