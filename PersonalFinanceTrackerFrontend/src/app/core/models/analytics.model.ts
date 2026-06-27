export interface CategoryExpense {
  category: string;
  amount: number;
}

export interface MonthlyOverview {
  month: string;
  income: number;
  expense: number;
}

export interface AnalyticsResponse {
  totalIncome: number;
  totalExpense: number;
  expenseByCategory: { [key: string]: number };
  monthlyIncome: { [key: string]: number };
  monthlyExpense: { [key: string]: number };
}