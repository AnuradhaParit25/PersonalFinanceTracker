import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { AnalyticsService } from '../../../core/services/analytics.service';
import { CategoryExpense, MonthlyOverview } from '../../../core/models/analytics.model';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeaderComponent],
  templateUrl: './analytics.component.html',
  styleUrls: ['./analytics.component.css']
})
export class AnalyticsComponent implements OnInit {
  categoryExpenses: CategoryExpense[] = [];
  monthlyOverview: MonthlyOverview[] = [];

  selectedMonth: string = 'all';
  selectedYear: string = 'all';

  months = [
    { value: 'all', label: 'All Months' },
    { value: '01', label: 'January' },
    { value: '02', label: 'February' },
    { value: '03', label: 'March' },
    { value: '04', label: 'April' },
    { value: '05', label: 'May' },
    { value: '06', label: 'June' },
    { value: '07', label: 'July' },
    { value: '08', label: 'August' },
    { value: '09', label: 'September' },
    { value: '10', label: 'October' },
    { value: '11', label: 'November' },
    { value: '12', label: 'December' }
  ];

  years: string[] = ['all', '2025', '2026'];

  chartColors: string[] = [
    '#3b82f6',
    '#22c55e',
    '#f59e0b',
    '#ef4444',
    '#8b5cf6',
    '#14b8a6',
    '#06b6d4',
    '#eab308'
  ];

  categoryChartGradient = '';
  totalCategoryExpense = 0;
  totalIncome = 0;
  totalExpense = 0;
  totalBalance = 0;
  savingsRate = 0;
  maxChartValue = 1;

  isLoading = false;
  errorMessage = '';

  constructor(
    private analyticsService: AnalyticsService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadAnalytics();
  }

  loadAnalytics(): void {
    this.isLoading = true;
    this.errorMessage = '';

    const month = this.selectedMonth === 'all' ? null : Number(this.selectedMonth);
    const year = this.selectedYear === 'all' ? null : Number(this.selectedYear);

    this.analyticsService.getAnalytics(month, year).subscribe({
      next: (res) => {
        this.totalIncome = Number(res.totalIncome || 0);
        this.totalExpense = Number(res.totalExpense || 0);
        this.totalBalance = this.totalIncome - this.totalExpense;

        this.savingsRate =
          this.totalIncome > 0 ? (this.totalBalance / this.totalIncome) * 100 : 0;

        this.categoryExpenses = Object.entries(res.expenseByCategory || {}).map(
          ([category, amount]) => ({
            category,
            amount: Number(amount)
          })
        );

        const incomeData = res.monthlyIncome || {};
        const expenseData = res.monthlyExpense || {};

        const allMonths = Array.from(
          new Set([
            ...Object.keys(incomeData),
            ...Object.keys(expenseData)
          ])
        ).sort();

        this.monthlyOverview = allMonths.map(monthKey => ({
          month: monthKey,
          income: Number(incomeData[monthKey] || 0),
          expense: Number(expenseData[monthKey] || 0)
        }));

        this.totalCategoryExpense = this.categoryExpenses.reduce(
          (sum, item) => sum + item.amount,
          0
        );

        this.maxChartValue = Math.max(
          ...this.monthlyOverview.map(item => Math.max(item.income, item.expense)),
          1
        );

        this.generateDonutChart();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Analytics load error:', err);
        this.errorMessage = 'Failed to load analytics data.';
        this.isLoading = false;
      }
    });
  }

  applyFilter(): void {
    this.loadAnalytics();
  }

  resetFilter(): void {
    this.selectedMonth = 'all';
    this.selectedYear = 'all';
    this.loadAnalytics();
  }

  generateDonutChart(): void {
    if (!this.totalCategoryExpense || this.categoryExpenses.length === 0) {
      this.categoryChartGradient = '#334155';
      return;
    }

    let start = 0;

    const segments = this.categoryExpenses.map((item, index) => {
      const percentage = (item.amount / this.totalCategoryExpense) * 100;
      const end = start + percentage;
      const color = this.chartColors[index % this.chartColors.length];
      const segment = `${color} ${start}% ${end}%`;
      start = end;
      return segment;
    });

    this.categoryChartGradient = `conic-gradient(${segments.join(', ')})`;
  }

  getBarHeight(value: number): number {
    return this.maxChartValue ? (value / this.maxChartValue) * 100 : 0;
  }

  getCategoryPercentage(amount: number): number {
    return this.totalCategoryExpense
      ? (amount / this.totalCategoryExpense) * 100
      : 0;
  }

  getTopCategory(): CategoryExpense | null {
    if (!this.categoryExpenses.length) return null;
    return [...this.categoryExpenses].sort((a, b) => b.amount - a.amount)[0];
  }

  getMonthBalance(item: MonthlyOverview): number {
    return item.income - item.expense;
  }

  formatMonth(month: string): string {
    const parts = month.split('-');
    if (parts.length !== 2) return month;

    const year = +parts[0];
    const monthIndex = +parts[1] - 1;

    return new Date(year, monthIndex).toLocaleString('en-US', {
      month: 'short',
      year: 'numeric'
    });
  }

  getExpenseWidth(amount: number): number {
    const max = Math.max(...this.categoryExpenses.map(x => x.amount), 1);
    return (amount / max) * 100;
  }
}