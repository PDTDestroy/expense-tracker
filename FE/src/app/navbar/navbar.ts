import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../services/auth';

@Component({
  selector: 'app-navbar',
  standalone: true,
  // Tích hợp RouterModule để sử dụng directive routerLink
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.css']
})
export class NavbarComponent {
  // Kết nối trực tiếp với lõi dịch vụ danh tính
  public authService = inject(AuthService);

  /**
   * Kích hoạt giao thức đóng gói phiên làm việc
   */
  public onLogout(): void {
    this.authService.logout();
  }
}
