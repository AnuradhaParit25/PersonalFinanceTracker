using Microsoft.EntityFrameworkCore;
using PersonalFinanceTracker.Data;
using PersonalFinanceTracker.DTOs.Transactions;
using PersonalFinanceTracker.Models;
using PersonalFinanceTracker.Services.Interfaces;

namespace PersonalFinanceTracker.Services
{
    public class TransactionService : ITransactionService
    {
        private readonly ApplicationDbContext _context;

        public TransactionService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<TransactionDto> CreateAsync(CreateTransactionDto dto, int userId)
        {
            var transaction = new Transaction
            {
                Title = dto.Title,
                Date = dto.Date,
                Description = dto.Description,
                Category = dto.Category,
                Type = dto.Type,
                Amount = dto.Amount,
                UserId = userId
            };

            _context.Transactions.Add(transaction);
            await _context.SaveChangesAsync();

            return new TransactionDto
            {
                Id = transaction.Id,
                Title = transaction.Title,
                Date = transaction.Date,
                Description = transaction.Description,
                Category = transaction.Category,
                Type = transaction.Type,
                Amount = transaction.Amount
            };
        }
        public async Task<List<TransactionDto>> GetAllAsync(int userId)
        {
            return await _context.Transactions
                .Where(t => t.UserId == userId)
                .Select(t => new TransactionDto
                {
                    Id = t.Id,
                    Title = t.Title,
                    Date = t.Date,
                    Description = t.Description,
                    Category = t.Category,
                    Type = t.Type,
                    Amount = t.Amount
                })
                .ToListAsync();
        }

        public async Task<TransactionDto?> GetByIdAsync(int id, int userId)
        {
            return await _context.Transactions
                .Where(t => t.Id == id && t.UserId == userId)
                .Select(t => new TransactionDto
                {
                    Id = t.Id,
                    Title = t.Title,
                    Date = t.Date,
                    Description = t.Description,
                    Category = t.Category,
                    Type = t.Type,
                    Amount = t.Amount
                })
                .FirstOrDefaultAsync();
        }

        public async Task<bool> UpdateAsync(int id, UpdateTransactionDto dto, int userId)
        {
            var transaction = await _context.Transactions
                .FirstOrDefaultAsync(t => t.Id == id && t.UserId == userId);

            if (transaction == null) return false;

            transaction.Title = dto.Title;
            transaction.Date = dto.Date;
            transaction.Description = dto.Description;
            transaction.Category = dto.Category;
            transaction.Type = dto.Type;
            transaction.Amount = dto.Amount;

            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> DeleteAsync(int id, int userId)
        {
            var transaction = await _context.Transactions
                .FirstOrDefaultAsync(t => t.Id == id && t.UserId == userId);

            if (transaction == null) return false;

            _context.Transactions.Remove(transaction);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}