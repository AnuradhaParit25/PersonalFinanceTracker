import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TransactionService } from '../../../core/services/transaction.service';
import { Transaction } from '../../../core/models/transaction.model';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeaderComponent],
  templateUrl: './transactions.component.html',
  styleUrls: ['./transactions.component.css']
})
export class TransactionsComponent implements OnInit {
  transactions: Transaction[] = [];
  filteredTransactions: Transaction[] = [];

  searchText = '';
  filterType = 'All Transactions';

  downloadType = 'All';
  selectedMonth = new Date().getMonth() + 1;
  selectedYear = new Date().getFullYear();

  showAddModal = false;
  isSaving = false;

  months = [
    { value: 1, name: 'January' },
    { value: 2, name: 'February' },
    { value: 3, name: 'March' },
    { value: 4, name: 'April' },
    { value: 5, name: 'May' },
    { value: 6, name: 'June' },
    { value: 7, name: 'July' },
    { value: 8, name: 'August' },
    { value: 9, name: 'September' },
    { value: 10, name: 'October' },
    { value: 11, name: 'November' },
    { value: 12, name: 'December' }
  ];

  years: number[] = [2024, 2025, 2026, 2027, 2028];

  categories: string[] = [
    'Salary',
    'Food',
    'Groceries',
    'Rent',
    'Travel',
    'Shopping',
    'Bills',
    'Healthcare',
    'Entertainment',
    'Other'
  ];

  newTransaction: Transaction = {
    id: 0,
    title: '',
    date: '',
    description: '',
    category: '',
    type: 'Expense',
    amount: 0
  };

  constructor(private transactionService: TransactionService) {}

  ngOnInit(): void {
    this.loadTransactions();
  }

  loadTransactions(): void {
    this.transactionService.getTransactions().subscribe({
      next: (data) => {
        this.transactions = data;
        this.applyFilters();
      },
      error: (err) => {
        console.error('Error loading transactions:', err);
      }
    });
  }

  applyFilters(): void {
    let data = [...this.transactions];
    const search = this.searchText.toLowerCase().trim();

    if (search) {
      data = data.filter(t =>
        (t.title?.toLowerCase().includes(search) || false) ||
        (t.description?.toLowerCase().includes(search) || false) ||
        (t.category?.toLowerCase().includes(search) || false)
      );
    }

    if (this.filterType === 'Income') {
      data = data.filter(t => t.type?.toLowerCase() === 'income');
    }

    if (this.filterType === 'Expense') {
      data = data.filter(t => t.type?.toLowerCase() === 'expense');
    }

    if (this.downloadType === 'Week') {
      const today = new Date();

      const startOfWeek = new Date(today);
      startOfWeek.setDate(today.getDate() - today.getDay());
      startOfWeek.setHours(0, 0, 0, 0);

      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);
      endOfWeek.setHours(23, 59, 59, 999);

      data = data.filter(t => {
        const d = this.getLocalDate(t.date);
        return d >= startOfWeek && d <= endOfWeek;
      });
    }

    if (this.downloadType === 'Month') {
      data = data.filter(t => {
        const d = this.getLocalDate(t.date);
        return (
          d.getMonth() + 1 === Number(this.selectedMonth) &&
          d.getFullYear() === Number(this.selectedYear)
        );
      });
    }

    if (this.downloadType === 'Year') {
      data = data.filter(t => {
        const d = this.getLocalDate(t.date);
        return d.getFullYear() === Number(this.selectedYear);
      });
    }

    this.filteredTransactions = data;
  }

  getLocalDate(dateValue: string): Date {
    const dateOnly = dateValue.split('T')[0];
    const parts = dateOnly.split('-');

    return new Date(
      Number(parts[0]),
      Number(parts[1]) - 1,
      Number(parts[2])
    );
  }

  openAddModal(): void {
    this.showAddModal = true;

    const today = new Date();
    const formattedDate = today.toISOString().split('T')[0];

    this.newTransaction = {
      id: 0,
      title: '',
      date: formattedDate,
      description: '',
      category: '',
      type: 'Expense',
      amount: 0
    };
  }

  closeAddModal(): void {
    if (this.isSaving) return;
    this.showAddModal = false;
  }

  saveTransaction(): void {
    if (this.isSaving) return;

    if (
      !this.newTransaction.title.trim() ||
      !this.newTransaction.category.trim() ||
      !this.newTransaction.date ||
      this.newTransaction.amount <= 0
    ) {
      alert('Please fill all fields correctly.');
      return;
    }

    this.isSaving = true;

    const payload = {
      title: this.newTransaction.title,
      description: this.newTransaction.description,
      category: this.newTransaction.category,
      type: this.newTransaction.type,
      amount: this.newTransaction.amount,
      date: this.newTransaction.date
    };

    this.transactionService.addTransaction(payload).subscribe({
      next: () => {
        this.isSaving = false;
        this.showAddModal = false;
        this.loadTransactions();
      },
      error: (err) => {
        console.error('Error saving transaction:', err);
        alert(err.error?.innerError || err.error?.message || 'Failed to save transaction.');
        this.isSaving = false;
      }
    });
  }

  downloadPDF(): void {
    if (this.filteredTransactions.length === 0) {
      alert('No transactions found for selected period.');
      return;
    }

    const data = [...this.filteredTransactions];

    const totalIncome = data
      .filter(t => t.type?.toLowerCase() === 'income')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const totalExpense = data
      .filter(t => t.type?.toLowerCase() === 'expense')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const balance = totalIncome - totalExpense;

    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text('Personal Finance Transactions Report', 14, 20);

    doc.setFontSize(10);
    doc.text(`Report Type: ${this.downloadType}`, 14, 28);
    doc.text(`Generated Date: ${new Date().toLocaleDateString('en-IN')}`, 14, 34);

    doc.text(`Total Income: Rs. ${totalIncome.toLocaleString('en-IN')}`, 14, 42);
    doc.text(`Total Expense: Rs. ${totalExpense.toLocaleString('en-IN')}`, 80, 42);
    doc.text(`Balance: Rs. ${balance.toLocaleString('en-IN')}`, 150, 42);

    const tableData = data.map(t => [
      this.formatDate(t.date),
      t.title,
      t.description || '-',
      t.category,
      t.type,
      `${t.type === 'Income' ? '+' : '-'} Rs. ${Number(t.amount).toLocaleString('en-IN')}`
    ]);

    autoTable(doc, {
      head: [['Date', 'Title', 'Description', 'Category', 'Type', 'Amount']],
      body: tableData,
      startY: 50,
      theme: 'striped',
      headStyles: {
        fillColor: [37, 99, 235]
      },
      styles: {
        fontSize: 9
      }
    });

    doc.save(
      `transactions-${this.downloadType.toLowerCase()}-${new Date().toISOString().split('T')[0]}.pdf`
    );
  }

  formatDate(dateValue: string): string {
    return dateValue ? dateValue.split('T')[0] : '';
  }

  deleteTransaction(id: number): void {
    this.transactionService.deleteTransaction(id).subscribe({
      next: () => {
        this.loadTransactions();
      },
      error: (err) => {
        console.error('Error deleting transaction:', err);
      }
    });
  }
}