import { Component, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('FE');
  public showLayout = signal<boolean>(false);
  public isCollapsed = signal<boolean>(false);
  constructor(private router: Router) {
    const currentPath = window.location.pathname;
    const isAuthPage = ['/login', '/register'].some((route) => currentPath.includes(route));
    this.showLayout.set(!isAuthPage);
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        const hideOnRoutes = ['/login', '/register'];
        const shouldHide = hideOnRoutes.some((route) => event.urlAfterRedirects.includes(route));
        this.showLayout.set(!shouldHide);
      });
  }
  public toggleSidebar(): void {
    this.isCollapsed.update((state) => !state);
  }
  logout(): void {
    localStorage.clear();
    sessionStorage.clear();
    this.router.navigate(['/login']).catch((err) => {
      console.error('Lỗi khi đóng cổng không gian:', err);
    });
  }
}
