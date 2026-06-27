using PersonalFinanceTracker.Models;

namespace PersonalFinanceTracker.Data
{
    public static class DbInitializer
    {
        public static void Initialize(ApplicationDbContext context)
        {
            context.Database.EnsureCreated();

            if (context.Categories.Any())
                return;

            var categories = new List<Category>
            {
                new Category { Name = "Salary", Type = "Income", Id = 1 },
                new Category { Name = "Food", Type = "Expense", Id = 1 },
                new Category { Name = "Travel", Type = "Expense", Id = 1 }
            };

            context.Categories.AddRange(categories);
            context.SaveChanges();
        }
    }
}
