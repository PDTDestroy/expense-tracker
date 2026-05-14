import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router'; // Bổ sung Router để chuyển hướng khi thành công
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule,RouterModule],
  templateUrl: './login.html'
})
export class Login {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  public loginForm: FormGroup;

  // Biến trạng thái lưu trữ cảnh báo từ máy chủ
  public errorMessage: string | null = null;

  constructor() {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  onSubmit() {
    if (this.loginForm.valid) {
      // Dọn dẹp cảnh báo cũ trước khi gửi yêu cầu mới
      this.errorMessage = null;

      this.authService.login(this.loginForm.value).subscribe({
        next: (response) => {
          console.log('Hệ thống cấp quyền truy cập. Đang chuyển hướng...');
          // Điều hướng ngài vào khu vực hệ thống chính (ví dụ: /dashboard)
          this.router.navigate(['/dashboard']);
        },
        error: (err) => {
          console.error('Báo cáo sự cố an ninh:', err);

          // Phân tích mã lỗi từ Backend .NET
          if (err.status === 401 || err.status === 400) {
            this.errorMessage = 'Thông tin tài khoản hoặc mật khẩu không chính xác. Xin ngài vui lòng kiểm tra lại.';
          } else if (err.status === 0) {
            this.errorMessage = 'Mất kết nối với máy chủ. Vui lòng kiểm tra lại đường truyền của ngài.';
          } else {
            this.errorMessage = 'Hệ thống đang gặp sự cố nội bộ. Vui lòng thử lại sau.';
          }
        }
      });
    } else {
      this.loginForm.markAllAsTouched();
    }
  }
}
