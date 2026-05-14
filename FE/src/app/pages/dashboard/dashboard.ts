import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import {
  SummaryService,
  SummaryData,
  CategoryExpense,
  MonthlySummary,
  Transaction,
} from '../../services/summary';
import Chart from 'chart.js/auto';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css'],
})
export class Dashboard implements OnInit {
  summary: SummaryData = {
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
    highestExpenseCategory: '',
    expenseByCategory: [],
  };
  isLoading: boolean = true;
  hasData: boolean = true;

  public donutChart: any;
  public barChart: any;

  selectedMonth: number = new Date().getMonth() + 1;
  selectedYear: number = new Date().getFullYear();

  months: number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  years: number[] = [2024, 2025, 2026, 2027];
  recentTransactions: Transaction[] = [];
  constructor(
    private summaryService: SummaryService,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.loadAllData();
  }

  onFilterChange(): void {
    this.loadAllData();
  }

  // Khối xử lý trung tâm đã được cập nhật chuẩn Zoneless
  loadAllData(): void {
    this.isLoading = true;

    // Sử dụng forkJoin để đợi cả 3 API hoàn tất trước khi xử lý
    forkJoin({
      summary: this.summaryService.getSummaryMetrics(this.selectedMonth, this.selectedYear),
      monthly: this.summaryService.getMonthlySummary(this.selectedYear),
      recent: this.summaryService.getRecentTransactions(),
    }).subscribe({
      next: (res) => {
        this.summary = res.summary;
        this.hasData = this.summary.totalIncome > 0 || this.summary.totalExpense > 0;
        this.recentTransactions = res.recent.slice(0, 5);
        this.isLoading = false;
        this.cdr.markForCheck();

        if (this.hasData) {
          setTimeout(() => {
            this.processCategoryData(res.summary.expenseByCategory);
            this.processMonthlyData(res.monthly);
          }, 0);
        }
      },
      error: (err) => {
        console.error('Lỗi truy cập máy chủ dữ liệu:', err);
        this.isLoading = false;
        this.hasData = false;

        this.cdr.markForCheck();
      },
    });
  }

  processCategoryData(data: CategoryExpense[]): void {
    if (!data || data.length === 0) return;
    const validData = data.filter((item) => item.totalAmount > 0);
    const labels = data.map((item) => item.categoryName);
    const amounts = data.map((item) => item.totalAmount);
    const colors = data.map((item) => item.colorHex || this.getRandomColor());

    this.renderDonutChart(labels, amounts, colors);
  }

  processMonthlyData(data: MonthlySummary[]): void {
    if (!data || data.length === 0) return;

    const labels = data.map((d) => `Tháng ${d.month}`);
    const incomeData = data.map((d) => d.totalIncome);
    const expenseData = data.map((d) => d.totalExpense);

    this.renderBarChart(labels, incomeData, expenseData);
  }

  renderDonutChart(labels: string[], data: number[], colors: string[]): void {
    if (this.donutChart) this.donutChart.destroy();

    const canvas = document.getElementById('expenseDonutChart') as HTMLCanvasElement;
    if (!canvas) return;

    this.donutChart = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: labels,
        datasets: [{ data: data, backgroundColor: colors, borderWidth: 0 }],
      },
      options: { responsive: true, maintainAspectRatio: false, cutout: '70%' },
    });
  }

  renderBarChart(labels: string[], income: number[], expense: number[]): void {
    if (this.barChart) this.barChart.destroy();

    const canvas = document.getElementById('monthlyBarChart') as HTMLCanvasElement;
    if (!canvas) return;

    this.barChart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          { label: 'Thu nhập', data: income, backgroundColor: '#10b981', borderRadius: 6 },
          { label: 'Chi tiêu', data: expense, backgroundColor: '#ef4444', borderRadius: 6 },
        ],
      },
      options: { responsive: true, maintainAspectRatio: false },
    });
  }
  private getRandomColor(): string {
    return (
      '#' +
      Math.floor(Math.random() * 16777215)
        .toString(16)
        .padStart(6, '0')
    );
  }
}
