import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CardComponent } from '../../shared/components/ui/card/card.component';
import { ButtonComponent } from '../../shared/components/ui/button/button.component';
import { BadgeComponent } from '../../shared/components/ui/badge/badge.component';
import { ModalComponent } from '../../shared/components/ui/modal/modal.component';
import { JobApplicationService } from '../../core/services/job-application.service';
import { ApplicationStatus } from '../../core/models/job-application.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CardComponent, ButtonComponent, BadgeComponent, ModalComponent, FormsModule],
  template: `
    <div class="flex flex-col gap-8 py-8 animate-fade-in-up">
      <div class="flex justify-between items-end">
        <div>
          <h1 class="text-3xl font-extrabold tracking-tight text-white mb-2">Your Applications</h1>
          <p class="text-ai-muted">Manage and track your job pipeline.</p>
        </div>
        <app-button variant="primary" (click)="isModalOpen.set(true)">
          + Add Application
        </app-button>
      </div>

      <!-- Application Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        @for (app of jobService.applications(); track app.id) {
          <app-card customClass="p-6 hover:-translate-y-1 transition-transform duration-300 relative group flex flex-col justify-between min-h-[200px]">
            <div>
              <div class="flex justify-between items-start mb-4">
                <h3 class="font-bold text-lg text-white leading-tight">{{ app.role }}</h3>
                @if (app.matchScore) {
                  <app-badge variant="default" class="shrink-0 ml-2">Match: {{ app.matchScore }}%</app-badge>
                }
              </div>
              <p class="text-sm text-ai-muted mb-4 font-medium">{{ app.company }} <span class="mx-1 opacity-50">•</span> {{ app.location }}</p>
              
              <div class="flex flex-wrap gap-2 mb-6">
                <app-badge [variant]="getStatusVariant(app.status)">{{ app.status }}</app-badge>
                <span class="text-xs text-ai-muted flex items-center ml-auto font-mono">
                  Applied: {{ app.appliedDate }}
                </span>
              </div>
            </div>

            <!-- Quick Actions -->
            <div class="flex gap-2 mt-auto pt-4 border-t border-ai-border/50">
              <select 
                class="flex-1 h-9 rounded-md border border-ai-border bg-ai-bg px-2 text-sm text-ai-text focus:ring-1 focus:ring-ai-primary outline-none cursor-pointer"
                [ngModel]="app.status"
                (ngModelChange)="jobService.updateStatus(app.id, $event)">
                <option value="Saved">Saved</option>
                <option value="Applied">Applied</option>
                <option value="Interviewing">Interviewing</option>
                <option value="Offered">Offered</option>
                <option value="Rejected">Rejected</option>
              </select>
              <button class="w-9 h-9 flex justify-center items-center rounded border border-red-500/30 text-red-400 hover:bg-red-500/10 hover:border-red-500 transition-colors cursor-pointer" (click)="jobService.deleteApplication(app.id)" title="Delete Application">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
              </button>
            </div>
          </app-card>
        } @empty {
          <div class="col-span-full py-16 text-center text-ai-muted border-2 border-dashed border-ai-border rounded-xl bg-ai-surface/30">
            <div class="w-16 h-16 bg-ai-bg rounded-full flex items-center justify-center mx-auto mb-4 border border-ai-border">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-ai-muted"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>
            </div>
            <p class="text-lg text-white font-medium mb-1">No applications yet</p>
            <p class="text-sm">Start tracking your job hunt by adding your first application!</p>
          </div>
        }
      </div>
    </div>

    <!-- Add Application Modal -->
    <app-modal [isOpen]="isModalOpen()" title="Add Job Application" (close)="isModalOpen.set(false)">
      <form (ngSubmit)="submitApplication()" class="flex flex-col gap-5 mt-2">
        <div>
          <label class="text-sm font-medium text-ai-muted mb-1.5 block">Company Name</label>
          <input type="text" [(ngModel)]="newApp.company" name="company" required class="flex h-11 w-full rounded-md border border-ai-border bg-ai-bg px-3 py-2 text-sm text-ai-text focus:ring-2 focus:ring-ai-primary outline-none transition-shadow" placeholder="e.g. OpenAI">
        </div>
        
        <div>
          <label class="text-sm font-medium text-ai-muted mb-1.5 block">Role / Title</label>
          <input type="text" [(ngModel)]="newApp.role" name="role" required class="flex h-11 w-full rounded-md border border-ai-border bg-ai-bg px-3 py-2 text-sm text-ai-text focus:ring-2 focus:ring-ai-primary outline-none transition-shadow" placeholder="e.g. Senior ML Engineer">
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="text-sm font-medium text-ai-muted mb-1.5 block">Location</label>
            <input type="text" [(ngModel)]="newApp.location" name="location" class="flex h-11 w-full rounded-md border border-ai-border bg-ai-bg px-3 py-2 text-sm text-ai-text focus:ring-2 focus:ring-ai-primary outline-none transition-shadow" placeholder="e.g. Remote">
          </div>
          <div>
            <label class="text-sm font-medium text-ai-muted mb-1.5 block">Status</label>
            <select [(ngModel)]="newApp.status" name="status" class="flex h-11 w-full rounded-md border border-ai-border bg-ai-bg px-3 py-2 text-sm text-ai-text focus:ring-2 focus:ring-ai-primary outline-none transition-shadow cursor-pointer">
              <option value="Saved">Saved</option>
              <option value="Applied">Applied</option>
              <option value="Interviewing">Interviewing</option>
              <option value="Offered">Offered</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        <div class="flex justify-end gap-3 mt-6 pt-4 border-t border-ai-border/50">
          <app-button variant="ghost" type="button" (click)="isModalOpen.set(false)">Cancel</app-button>
          <app-button variant="primary" type="submit">Save Application</app-button>
        </div>
      </form>
    </app-modal>
  `,
  styles: [`
    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .animate-fade-in-up {
      animation: fadeInUp 0.4s ease-out forwards;
    }
  `]
})
export class HomeComponent {
  jobService = inject(JobApplicationService);
  isModalOpen = signal(false);

  newApp = {
    company: '',
    role: '',
    location: '',
    status: 'Applied' as ApplicationStatus
  };

  getStatusVariant(status: ApplicationStatus): 'default' | 'success' | 'warning' | 'error' {
    switch (status) {
      case 'Saved': return 'default';
      case 'Applied': return 'default';
      case 'Interviewing': return 'warning';
      case 'Offered': return 'success';
      case 'Rejected': return 'error';
      default: return 'default';
    }
  }

  submitApplication() {
    if (!this.newApp.company || !this.newApp.role) return;

    this.jobService.addApplication({
      company: this.newApp.company,
      role: this.newApp.role,
      location: this.newApp.location,
      status: this.newApp.status,
      appliedDate: new Date().toISOString().split('T')[0],
      matchScore: Math.floor(Math.random() * 20) + 80 // Fake match score 80-99%
    });

    this.isModalOpen.set(false);
    this.newApp = { company: '', role: '', location: '', status: 'Applied' };
  }
}
