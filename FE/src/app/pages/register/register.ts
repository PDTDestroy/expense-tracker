import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
  ValidationErrors
} from '@angular/forms';

// Hàm kiểm tra khớp mật khẩu cấp cục bộ
export function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password');
  const confirmPassword = control.get('confirmPassword');

  if (password && confirmPassword && password.value !== confirmPassword.value) {
    confirmPassword.setErrors({ passwordMismatch: true });
    return { passwordMismatch: true };
  } else {
    // Xóa lỗi nếu đã khớp
    if (confirmPassword?.hasError('passwordMismatch')) {
      confirmPassword.setErrors(null);
    }
    return null;
  }
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './register.html', // Ngài có thể chuyển sang templateUrl nếu muốn tách file
  styles: [],
})
export class Register {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService); // Nạp dịch vụ API
  private router = inject(Router);
  public registerForm: FormGroup;

  constructor() {
    // Khởi tạo biểu mẫu với các trường và điều kiện xác thực
    this.registerForm = this.fb.group(
      {
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: ['', Validators.required],
      },
      { validators: passwordMatchValidator },
    );
  }

  // Hàm kích hoạt khi ngài gửi biểu mẫu
  onSubmit() {
    if (this.registerForm.valid) {
      console.log('Đang mã hóa và gửi yêu cầu khởi tạo...');

      // Bóc tách dữ liệu gửi đi (không cần gửi confirmPassword xuống database)
      const { email, password } = this.registerForm.value;

      this.authService.register({ email, password }).subscribe({
        next: (response) => {
          console.log('Khởi tạo tài khoản thành công thưa ngài.');
          this.router.navigate(['/login']);
        },
        error: (err) => {
          // Ghi lại toàn bộ log lỗi vào hộp đen (Console) để phục vụ công tác gỡ lỗi sau này
          console.error('Hệ thống máy chủ từ chối yêu cầu:', err);

          // Bóc tách thông báo lỗi động từ gói tin JSON của .NET
          // Toán tử '?.' được sử dụng như một lá chắn, ngăn hệ thống sập nguồn nếu Backend không trả về message
          const serverMessage =
            err.error?.message || 'Khởi tạo thất bại do gián đoạn kết nối máy chủ.';

          // Kích hoạt hệ thống còi báo động (sẽ hiển thị dạng "localhost cho biết...")
          alert(serverMessage);
        },
      });
    } else {
      this.registerForm.markAllAsTouched();
    }
  }
}
