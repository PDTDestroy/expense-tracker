import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Ngài có thể tách Interface này ra một file models riêng (ví dụ: transaction.model.ts)
// Cấu trúc này được giả lập dựa trên các trường dữ liệu thông dụng của hệ thống quản lý chi tiêu
export interface TransactionServices {
  id?: number | string;
  amount: number;
  categoryId: number;
  type: number; // ⚠️ THÊM DÒNG NÀY: Khớp với cột 'int Type' bên C# (0 là Chi, 1 là Thu)
  date: string; // Đổi transactionDate thành date cho khớp DTO
  note?: string; // Đổi notes thành note cho khớp DTO
  description?: string; // Khai báo thêm trường description cho Mô tả
  category?: {
    // Vẫn giữ lại object này đề phòng ngài muốn hiển thị tên Danh mục (name) ra giao diện
    id: number;
    name: string;
    types: number;
  };
}
@Injectable({
  providedIn: 'root',
})
export class TransactionService {
  // Kích hoạt HttpClient thông qua hàm inject của Angular
  private http = inject(HttpClient);

  // Điểm nối API đến máy chủ .NET 10 của ngài
  // Giả định controller là TransactionsController
  private readonly apiUrl = 'http://localhost:5232/api/transactions';

  constructor() {
    console.log('TransactionService đã được khởi động, thưa ngài.');
  }

  /**
   * Truy xuất toàn bộ danh sách giao dịch
   */
  public getAll(): Observable<TransactionServices[]> {
    return this.http.get<TransactionServices[]>(this.apiUrl);
  }

  /**
   * Khởi tạo một giao dịch mới
   * @param transaction Dữ liệu giao dịch cần tạo
   */
  public create(transaction: TransactionServices): Observable<TransactionServices> {
    return this.http.post<TransactionServices>(this.apiUrl, transaction);
  }

  /**
   * Cập nhật thông tin một giao dịch hiện có
   * @param id Mã định danh của giao dịch
   * @param transaction Dữ liệu mới để ghi đè
   */
  public update(
    id: number | string,
    transaction: TransactionServices,
  ): Observable<TransactionServices> {
    const endpoint = `${this.apiUrl}/${id}`;
    return this.http.put<TransactionServices>(endpoint, transaction);
  }

  /**
   * Xóa bỏ một giao dịch khỏi cơ sở dữ liệu
   * @param id Mã định danh của giao dịch cần tiêu hủy
   */
  public delete(id: number | string): Observable<void> {
    const endpoint = `${this.apiUrl}/${id}`;
    return this.http.delete<void>(endpoint);
  }
}
