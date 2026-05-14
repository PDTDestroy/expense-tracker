import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { jwtDecode } from 'jwt-decode';


export interface LoginRequest {
  email?: string | null;
  password?: string | null;
}

export interface AuthResponse {
  token: string;
  message?: string;
}

// Khai báo bản đồ dữ liệu (Payload) chuẩn dựa trên cấu hình Claim của .NET
export interface UserPayload {
  sub?: string; // Tương ứng với User ID
  email?: string;
  role?: string;
  exp?: number; // Thời hạn của Token
  [key: string]: any; // Mở rộng cho các Claim khác
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private readonly apiUrl = 'http://localhost:5232/api/Auth';
  private readonly TOKEN_KEY = 'jwt_token';

  // Sử dụng Signal để phát sóng trạng thái người dùng hiện tại tới toàn hệ thống
  public currentUser = signal<UserPayload | null>(null);

  constructor() {
    // Tự động khôi phục phiên làm việc khi hệ thống (trình duyệt) khởi động lại
    this.restoreSession();
  }

  public login(credentials: LoginRequest): Observable<AuthResponse> {
    const endpoint = `${this.apiUrl}/login`;

    return this.http.post<AuthResponse>(endpoint, credentials).pipe(
      tap((response) => {
        if (response && response.token) {
          this.saveToken(response.token);
          this.decodeAndSetUser(response.token);
          console.log('Xác thực thành công. Dữ liệu định danh đã được giải mã thưa ngài.');
        }
      })
    );
  }
  public register(userData: any): Observable<any> {
    const endpoint = `${this.apiUrl}/register`;
    return this.http.post(endpoint, userData);
  }
  public isLoggedIn(): boolean {
    return !!localStorage.getItem(this.TOKEN_KEY);
  }

  private saveToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  /**
   * Phân tách JWT và lưu thông tin vào Signal
   */
  private decodeAndSetUser(token: string): void {
    try {
      const decodedInfo = jwtDecode<UserPayload>(token);
      this.currentUser.set(decodedInfo);

      // Ngài có thể in ra console để kiểm tra các Claim từ .NET truyền xuống
      // console.log('Hồ sơ người dùng:', decodedInfo);
    } catch (error) {
      console.error('Phát hiện lỗi cấu trúc JWT. Gói tin có thể đã bị can thiệp.', error);
      this.logout();
    }
  }

  /**
   * Khôi phục thông tin từ LocalStorage khi tải lại trang
   */
  private restoreSession(): void {
    const token = localStorage.getItem(this.TOKEN_KEY);
    if (token) {
      this.decodeAndSetUser(token);
    }
  }

  public logout(): void {
    // 1. Tiêu hủy chứng thư số trong két sắt trình duyệt
    localStorage.removeItem(this.TOKEN_KEY);

    // 2. Xóa dữ liệu định danh khỏi bộ nhớ đệm (Signal)
    this.currentUser.set(null);

    console.log('Quá trình thoái lui hoàn tất. Đang phong tỏa khu vực và điều hướng...');

    // 3. Đẩy luồng truy cập trở về cổng đăng nhập
    this.router.navigate(['/login']);
  }
}
