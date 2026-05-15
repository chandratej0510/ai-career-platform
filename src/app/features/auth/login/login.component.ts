import { Component, inject } from '@angular/core';
import { AuthService } from '../../../core/auth/auth.service';
import { ButtonComponent } from '../../../shared/components/ui/button/button.component';
import { CardComponent } from '../../../shared/components/ui/card/card.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ButtonComponent, CardComponent],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-ai-bg relative overflow-hidden px-4">
      <!-- Background Glow Effects -->
      <div class="absolute top-[-10%] left-[-10%] w-96 h-96 bg-ai-primary/20 blur-[120px] rounded-full pointer-events-none"></div>
      <div class="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-ai-accent/20 blur-[120px] rounded-full pointer-events-none"></div>

      <app-card customClass="w-full max-w-md p-8 relative z-10 border-ai-border/50 bg-ai-surface/80 backdrop-blur-xl text-center shadow-2xl">
        <div class="w-16 h-16 bg-ai-primary/10 text-ai-primary rounded-2xl flex items-center justify-center mx-auto mb-6 border border-ai-primary/20">
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
          </svg>
        </div>
        
        <h2 class="text-3xl font-extrabold text-white mb-2 tracking-tight">Welcome Back</h2>
        <p class="text-ai-muted mb-8 text-sm">Sign in to continue to your Career Intelligence Dashboard.</p>

        <app-button variant="primary" customClass="w-full h-12 text-base flex gap-3 shadow-lg shadow-ai-primary/20" (click)="signIn()">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          Continue with Google
        </app-button>
        
        <p class="text-xs text-ai-muted mt-8">
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </p>
      </app-card>
    </div>
  `
})
export class LoginComponent {
  authService = inject(AuthService);

  async signIn() {
    await this.authService.loginWithGoogle();
  }
}
