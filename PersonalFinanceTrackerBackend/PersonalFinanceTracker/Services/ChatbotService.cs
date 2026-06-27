using PersonalFinanceTracker.Models;
using PersonalFinanceTracker.Services.Interfaces;

namespace PersonalFinanceTracker.Services
{
    public class ChatbotService : IChatbotService
    {
        public ChatbotResponse GetResponse(string userMessage)
        {
            if (string.IsNullOrWhiteSpace(userMessage))
            {
                return new ChatbotResponse
                {
                    UserMessage = userMessage,
                    BotReply = "Please enter a message so I can help you."
                };
            }

            string input = userMessage.Trim().ToLower();

            string reply = input switch
            {
                var msg when msg.Contains("what is personal finance tracker") ||
                             msg.Contains("about this project") =>
                    "Personal Finance Tracker is a web-based system that helps users manage income, expenses, budgets, goals, and financial reports in one place.",

                var msg when msg.Contains("how to add income") ||
                             msg.Contains("add income") =>
                    "Go to the Transactions page, click Add Transaction, select Income, enter amount, category, date, and save it.",

                var msg when msg.Contains("how to add expense") ||
                             msg.Contains("add expense") =>
                    "Go to the Transactions page, click Add Transaction, select Expense, enter amount, category, date, and save it.",

                var msg when msg.Contains("budget") ||
                             msg.Contains("set limit") ||
                             msg.Contains("expense limit") =>
                    "You can set a monthly budget limit from the Budget or Settings section. The system will help you track spending against your limit.",

                var msg when msg.Contains("expense is high") ||
                             msg.Contains("expense alert") ||
                             msg.Contains("email alert") =>
                    "When your monthly expense becomes greater than your income or budget limit, the system can send you an email alert.",

                var msg when msg.Contains("analytics") ||
                             msg.Contains("chart") ||
                             msg.Contains("graph") =>
                    "The Analytics page shows your income, expenses, category-wise spending, and monthly financial overview using charts.",

                var msg when msg.Contains("category") ||
                             msg.Contains("expense category") =>
                    "Categories help you organize transactions, such as Food, Travel, Shopping, Bills, Salary, and Savings.",

                var msg when msg.Contains("monthly report") ||
                             msg.Contains("pdf report") ||
                             msg.Contains("download report") =>
                    "You can generate a monthly finance report in PDF format to view your income, expenses, savings, and budget status.",

                var msg when msg.Contains("savings") ||
                             msg.Contains("how to save money") =>
                    "To improve savings, reduce unnecessary expenses, set a monthly budget, track daily spending, and review analytics regularly.",

                var msg when msg.Contains("profile") =>
                    "You can view your name, email, and account details from the Profile section.",

                var msg when msg.Contains("logout") =>
                    "You can logout by clicking the Logout button from the sidebar or profile menu.",

                var msg when msg.Contains("dashboard") ||
                             msg.Contains("overview") =>
                    "The Dashboard gives a quick summary of total income, total expenses, balance, recent transactions, and budget status.",

                var msg when msg.Contains("transaction") ||
                             msg.Contains("transactions") =>
                    "The Transactions page displays all your income and expense records with filters and search options.",

                var msg when msg.Contains("secure") ||
                             msg.Contains("security") ||
                             msg.Contains("login") =>
                    "Your finance data is protected using secure login and JWT authentication.",

                _ =>
                    "Sorry, I could not understand that. You can ask about income, expenses, budget, analytics, PDF reports, email alerts, transactions, or savings tips."
            };

            return new ChatbotResponse
            {
                UserMessage = userMessage,
                BotReply = reply,
                Timestamp = DateTime.Now
            };
        }
    }
}