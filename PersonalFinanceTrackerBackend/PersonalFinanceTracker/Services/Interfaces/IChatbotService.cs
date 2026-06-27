using PersonalFinanceTracker.Models;

namespace PersonalFinanceTracker.Services.Interfaces
{
    public interface IChatbotService
    {
        ChatbotResponse GetResponse(string userMessage);
    }
}