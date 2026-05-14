import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../../auth/services/auth.service';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment';
import { UpdateUserResponse } from '../../../../auth/interfaces/update-user.interface';
import { Router } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit {
  isAuthenticated = false;
  user$: Observable<any>;
  user: UpdateUserResponse | null = null;
  userName: string | null = null;
  userImage: string | null = null;
  userRole: string | null = null;

  constructor(public authService: AuthService, public router: Router) {
    this.user$ = this.authService.user$;
  }

  ngOnInit(): void {
    this.user$.subscribe((user) => {
      this.user = user ?? null;
      this.isAuthenticated = !!user;

      this.userName = this.getUserFullName(user);
      this.userImage = this.getUserImage(user);
      this.userRole = this.getUserRole(user);

      this.handleRedirectAfterLogout(user);
    });
  }

  private handleRedirectAfterLogout(user: any): void {
    if (user) return;

    const currentUrl = this.router.url;

    if (
      currentUrl.startsWith('/dashboard/cameras') ||
      currentUrl.startsWith('/dashboard/monitor') ||
      currentUrl.startsWith('/dashboard/profile') ||
      currentUrl.startsWith('/dashboard/activity') ||
      currentUrl.startsWith('/dashboard/file-system') ||
      currentUrl.startsWith('/dashboard/settings') ||
      currentUrl.startsWith('/dashboard/control-center') ||
      currentUrl.startsWith('/dashboard/activity-map') ||
      currentUrl.startsWith('/dashboard/ghost-mode')
    ) {
      this.router.navigate(['/dashboard/home']);
    }
  }

  getUserImage(user: UpdateUserResponse | null): string | null {
    if (!user?.image) return null;

    return `${environment.API_URL}/files/${user.image}?v=${
      user.updated_at ?? Date.now()
    }`;
  }

  getUserRole(user: UpdateUserResponse | null): string | null {
    if (!user?.role) return null;

    return user.role;
  }

  getUserFullName(user: UpdateUserResponse | null): string | null {
    if (!user) return null;

    return (
      user.fullname ||
      (user as any).fullName ||
      (user as any).name ||
      (user as any).username ||
      null
    );
  }
}