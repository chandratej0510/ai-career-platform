import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { ButtonComponent } from '../../shared/components/ui/button/button.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ButtonComponent],
  template: `
    <div class="min-h-screen flex flex-col relative overflow-hidden bg-ai-bg text-ai-text">
      <!-- Background Glow Effects -->
      <div class="absolute top-[-10%] left-[-10%] w-96 h-96 bg-ai-primary/20 blur-[120px] rounded-full pointer-events-none"></div>
      <div class="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-ai-accent/20 blur-[120px] rounded-full pointer-events-none"></div>
      
      <!-- Navbar -->
      <header class="h-16 border-b border-ai-border bg-ai-surface/50 backdrop-blur-md sticky top-0 z-50 flex items-center justify-between px-6">
        <div class="flex items-center gap-8">
          <div class="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-ai-primary to-ai-accent">
            AI Career Intelligence
          </div>
          
          <nav class="hidden md:flex gap-1">
            <a routerLink="/" routerLinkActive="bg-ai-surface text-white" [routerLinkActiveOptions]="{exact: true}" class="px-3 py-1.5 rounded-md text-sm font-medium text-ai-muted hover:text-white hover:bg-ai-surface/50 transition-colors">
              Grid View
            </a>
            <a routerLink="/kanban" routerLinkActive="bg-ai-surface text-white" class="px-3 py-1.5 rounded-md text-sm font-medium text-ai-muted hover:text-white hover:bg-ai-surface/50 transition-colors">
              Kanban Board
            </a>
            <a routerLink="/analytics" routerLinkActive="bg-ai-surface text-white" class="px-3 py-1.5 rounded-md text-sm font-medium text-ai-muted hover:text-white hover:bg-ai-surface/50 transition-colors">
              Analytics
            </a>
            <a routerLink="/ai-matcher" routerLinkActive="bg-ai-surface text-white" class="px-3 py-1.5 rounded-md text-sm font-medium text-ai-muted hover:text-white hover:bg-ai-surface/50 transition-colors flex items-center gap-1.5 ml-2 border border-ai-primary/20 bg-ai-primary/5">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-ai-primary"><path d="M2 12h4l2-9 5 18 3-10h4"></path></svg>
              AI Matcher
            </a>
          </nav>
        </div>
        
        @if (authService.currentUser()) {
          <div class="flex items-center gap-4">
            <div class="flex items-center gap-2">
              <img [src]="authService.currentUser()?.photoURL || 'assets/default-avatar.png'" class="w-8 h-8 rounded-full border border-ai-border" alt="Avatar" onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=\\'http://www.w3.org/2000/svg\\' viewBox=\\'0 0 24 24\\' fill=\\'none\\' stroke=\\'currentColor\\' stroke-width=\\'2\\'><circle cx=\\'12\\' cy=\\'12\\' r=\\'10\\'/><path d=\\'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM6 20v-1a6 6 0 0 1 12 0v1\\'/></svg>'">
              <span class="text-sm font-medium hidden md:block text-white">{{ authService.currentUser()?.displayName }}</span>
            </div>
            <app-button variant="ghost" size="sm" (click)="authService.logout()">Logout</app-button>
          </div>
        }
      </header>

      <!-- Main Content -->
      <main class="flex-1 w-full max-w-7xl mx-auto p-6 z-10">
        <router-outlet></router-outlet>
      </main>
    </div>
  `
})
export class MainLayoutComponent {
  authService = inject(AuthService);
}
