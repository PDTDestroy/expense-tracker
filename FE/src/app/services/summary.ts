import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CategoryExpense {
  categoryName: string;
  totalAmount: number;
  colorHex: string; // Tùy chọn: màu sắc riêng cho từng danh mục
}

// Giao diện định nghĩa cấu trúc dữ liệu trả về từ .NET
export interface SummaryData {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  highestExpenseCategory: string;
  expenseByCategory: CategoryExpense[];
}

export interface MonthlySummary {
  month: number;
  totalIncome: number;
  totalExpense: number;
}
export interface TransactionCategory {
  id: number;
  name: string;
}
export interface Transaction {
  id: number;
  description: string;
  amount: number;
  date: string;
  type: number;
  category?: TransactionCategory;
}

@Injectable({
  providedIn: 'root',
})
export class SummaryService {
  private apiUrl = 'http://localhost:5232/api/Transactions';
  constructor(private http: HttpClient) {}
  getSummaryMetrics(month: number, year: number): Observable<SummaryData> {
    return this.http.get<SummaryData>(`${this.apiUrl}/summary?month=${month}&year=${year}`);
  }
  getMonthlySummary(year: number): Observable<MonthlySummary[]> {
    return this.http.get<MonthlySummary[]>(`${this.apiUrl}/summary/monthly?year=${year}`);
  }
  getRecentTransactions(): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(this.apiUrl);
  }
}
