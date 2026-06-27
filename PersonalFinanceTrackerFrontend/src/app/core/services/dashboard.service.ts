import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { TransactionService } from './transaction.service';
import { Summary } from '../models/summary.model';
import { CategoryExpense, MonthlyOverview } from '../models/analytics.model';
import { Transaction } from '../models/transaction.model';


@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  constructor(private transactionService: TransactionService) {}

  getSummary(): Observable<Summary> {
    return this.transactionService.getTransactions().pipe(
      map((transactions: Transaction[]) => {
        const income = transactions
          .filter(t => t.type === 'Income')
          .reduce((sum, t) => sum + t.amount, 0);

        const expenses = transactions
          .filter(t => t.type === 'Expense')
          .reduce((sum, t) => sum + t.amount, 0);

        return {
          totalBalance: income - expenses,
          income,
          expenses
        };
      })
    );
  }

  getRecentTransactions(): Observable<Transaction[]> {
    return this.transactionService.getTransactions().pipe(
      map((transactions: Transaction[]) => transactions.slice(0, 5))
    );
  }

  getCategoryExpenses(): Observable<CategoryExpense[]> {
    return this.transactionService.getTransactions().pipe(
      map((transactions: Transaction[]) => {
        const expenses = transactions.filter(t => t.type === 'Expense');
        const total = expenses.reduce((sum, t) => sum + t.amount, 0);

        const grouped: { [key: string]: number } = {};
        expenses.forEach(t => {
          grouped[t.category] = (grouped[t.category] || 0) + t.amount;
        });

        return Object.keys(grouped).map(category => ({
          category,
          amount: grouped[category],
          percent: total ? Math.round((grouped[category] / total) * 100) : 0
        }));
      })
    );
  }

  getMonthlyOverview(): Observable<MonthlyOverview[]> {
    return this.transactionService.getTransactions().pipe(
      map((transactions: Transaction[]) => {
        const grouped: {
          [month: string]: { income: number; expense: number };
        } = {};

        transactions.forEach(t => {
          const month = new Date(t.date).toLocaleString('default', { month: 'short' });

          if (!grouped[month]) {
            grouped[month] = { income: 0, expense: 0 };
          }

          if (t.type === 'Income') {
            grouped[month].income += t.amount;
          } else if (t.type === 'Expense') {
            grouped[month].expense += t.amount;
          }
        });

        return Object.keys(grouped).map(month => ({
          month,
          income: grouped[month].income,
          expense: grouped[month].expense
        }));
      })
    );
  }

  getCashFlowData(): Observable<{ date: string; value: number }[]> {
    return this.transactionService.getTransactions().pipe(
      map((transactions: Transaction[]) => {
        const sorted = [...transactions].sort(
          (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
        );

        let balance = 0;

        return sorted.map(t => {
          if (t.type === 'Income') {
            balance += t.amount;
          } else {
            balance -= t.amount;
          }

          return {
            date: new Date(t.date).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric'
            }),
            value: balance
          };
        });
      })
    );
  }
}