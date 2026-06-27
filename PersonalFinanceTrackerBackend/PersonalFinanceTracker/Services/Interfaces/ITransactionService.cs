using PersonalFinanceTracker.DTOs.Transactions;

namespace PersonalFinanceTracker.Services.Interfaces
{
    public interface ITransactionService
    {
        Task<List<TransactionDto>> GetAllAsync(int userId);
        Task<TransactionDto?> GetByIdAsync(int id, int userId);
        Task<TransactionDto> CreateAsync(CreateTransactionDto dto, int userId);
        Task<bool> UpdateAsync(int id, UpdateTransactionDto dto, int userId);
        Task<bool> DeleteAsync(int id, int userId);
    }
}