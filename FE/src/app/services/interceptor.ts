import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth'; // Điều chỉnh đường dẫn cho khớp với vị trí tệp của ngài

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Kích hoạt dependency injection để lấy instance của AuthService
  const authService = inject(AuthService);

  // Truy xuất chứng thư số từ két sắt trình duyệt dựa trên khóa ngài đã định nghĩa
  const token = localStorage.getItem('jwt_token');

  // Khởi tạo một bản sao của request mặc định
  let authReq = req;

  // Cấp phép: Nếu tồn tại token, tự động đính kèm vào luồng HTTP
  if (token) {
    authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  // Đẩy luồng dữ liệu về phía máy chủ và thiết lập radar giám sát phản hồi
  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // Đánh chặn mã lỗi 401 (Hết hạn hoặc sai token) từ .NET
      if (error.status === 401) {
        console.warn('Cảnh báo an ninh: Chứng thư số đã hết hạn hoặc không hợp lệ. Đang tiến hành đóng băng phiên làm việc...');

        // Kích hoạt giao thức thoái lui ngài đã viết sẵn trong AuthService
        authService.logout();
      }

      // Chuyển tiếp lỗi để các service khác xử lý nếu cần thiết
      return throwError(() => error);
    })
  );
};
