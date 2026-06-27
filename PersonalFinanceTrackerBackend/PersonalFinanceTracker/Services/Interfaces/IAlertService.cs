using System.Threading.Tasks;

namespace PersonalFinanceTracker.Services.Interfaces
{
    public interface IAlertService
    {
        Task<bool> CheckExpenseAlert(int userId, string userEmail);
        Task CheckBudgetAndSendAlertAsync(int userId);
    }
}