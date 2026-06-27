import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { AnalyticsService } from '../../../core/services/analytics.service';

@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent],
  templateUrl: './overview.component.html',
  styleUrls: ['./overview.component.css']
})
export class OverviewComponent implements OnInit {
  totalIncome: number = 0;
  totalExpense: number = 0;
  totalBalance: number = 0;
  topCategory: string = 'N/A';

  monthlyIncome: number = 0;
  monthlyExpense: number = 0;

  isLoading: boolean = false;
  errorMessage: string = '';

  constructor(private analyticsService: AnalyticsService,private cdr: ChangeDetectorRef /// <reference path="" />
  ) {}

  ngOnInit(): void {
    this.loadOverviewData();
  }

  loadOverviewData(): void {
    this.cdr.detectChanges();
    this.isLoading = true;
    this.errorMessage = '';

    this.analyticsService.getAnalytics().subscribe({
      next: (res: any) => {
        console.log('Overview API response:', res);

        this.totalIncome = Number(res?.totalIncome || 0);
        this.totalExpense = Number(res?.totalExpense || 0);
        this.totalBalance = this.totalIncome - this.totalExpense;

        const expenseByCategory = res?.expenseByCategory || {};
        const categories = Object.entries(expenseByCategory) as [string, number][];

        if (categories.length > 0) {
          categories.sort((a, b) => Number(b[1]) - Number(a[1]));
          this.topCategory = categories[0][0];
        } else {
          this.topCategory = 'N/A';
        }

        const monthlyIncomeData = res?.monthlyIncome || {};
        const monthlyExpenseData = res?.monthlyExpense || {};

        const allMonths = Array.from(
          new Set([
            ...Object.keys(monthlyIncomeData),
            ...Object.keys(monthlyExpenseData)
          ])
        ).sort();

        if (allMonths.length > 0) {
          const latestMonth = allMonths[allMonths.length - 1];
          this.monthlyIncome = Number(monthlyIncomeData[latestMonth] || 0);
          this.monthlyExpense = Number(monthlyExpenseData[latestMonth] || 0);
        } else {
          this.monthlyIncome = 0;
          this.monthlyExpense = 0;
        }
        
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Overview load error:', err);
        this.errorMessage = 'Failed to load overview data.';
        this.isLoading = false;
      }
    });
  }
}