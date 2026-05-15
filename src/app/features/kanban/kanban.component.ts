import { Component, inject } from '@angular/core';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { JobApplicationService } from '../../core/services/job-application.service';
import { JobApplication, ApplicationStatus } from '../../core/models/job-application.model';
import { BadgeComponent } from '../../shared/components/ui/badge/badge.component';

@Component({
  selector: 'app-kanban',
  standalone: true,
  imports: [DragDropModule, BadgeComponent],
  template: `
    <div class="flex flex-col h-full py-8 animate-fade-in-up">
      <div class="mb-6">
        <h1 class="text-3xl font-extrabold tracking-tight text-white mb-2">Kanban Board</h1>
        <p class="text-ai-muted">Drag and drop your applications to update their status.</p>
      </div>

      <!-- Ensure the parent container can scroll horizontally if needed -->
      <div class="flex gap-6 overflow-x-auto pb-4 h-full min-h-[600px] w-full" cdkDropListGroup>
        
        @for (column of columns; track column.status) {
          <div class="flex flex-col w-80 shrink-0 bg-ai-surface/40 rounded-xl border border-ai-border/50 overflow-hidden">
            <div class="p-4 border-b border-ai-border/50 bg-ai-surface/80 backdrop-blur-sm flex justify-between items-center">
              <h2 class="font-bold text-white">{{ column.name }}</h2>
              <app-badge [variant]="column.variant">{{ getColumnApps(column.status).length }}</app-badge>
            </div>
            
            <div 
              class="flex-1 p-3 overflow-y-auto"
              cdkDropList
              [cdkDropListData]="getColumnApps(column.status)"
              (cdkDropListDropped)="drop($event, column.status)">
              
              @for (app of getColumnApps(column.status); track app.id) {
                <div 
                  class="bg-ai-surface border border-ai-border rounded-lg p-4 mb-3 shadow-md cursor-grab active:cursor-grabbing hover:border-ai-primary/50 transition-colors"
                  cdkDrag>
                  <div class="flex justify-between items-start mb-2">
                    <h3 class="font-bold text-white text-sm leading-tight">{{ app.role }}</h3>
                    @if (app.matchScore) {
                      <span class="text-xs font-mono text-ai-primary bg-ai-primary/10 px-1.5 py-0.5 rounded">{{ app.matchScore }}%</span>
                    }
                  </div>
                  <p class="text-xs text-ai-muted mb-3 font-medium">{{ app.company }}</p>
                  <div class="text-[10px] text-ai-muted/70 text-right font-mono">
                    {{ app.appliedDate }}
                  </div>
                </div>
              }
              
              <!-- Empty state placeholder for drop zones -->
              @if (getColumnApps(column.status).length === 0) {
                <div class="h-20 border-2 border-dashed border-ai-border/50 rounded-lg flex items-center justify-center text-ai-muted text-xs">
                  Drop here
                </div>
              }
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .animate-fade-in-up {
      animation: fadeInUp 0.4s ease-out forwards;
    }
    /* CDK Drag & Drop specific styles */
    .cdk-drag-preview {
      box-sizing: border-box;
      border-radius: 0.5rem;
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 10px 10px -5px rgba(0, 0, 0, 0.3);
      opacity: 0.9;
      border: 1px solid var(--color-ai-primary) !important;
      background: var(--color-ai-surface) !important;
    }
    .cdk-drag-placeholder {
      opacity: 0.3;
      border: 2px dashed var(--color-ai-border);
      background: transparent;
    }
    .cdk-drag-animating {
      transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
    }
    .cdk-drop-list-dragging .cdk-drag {
      transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
    }
  `]
})
export class KanbanComponent {
  jobService = inject(JobApplicationService);

  columns: { name: string, status: ApplicationStatus, variant: any }[] = [
    { name: 'Saved', status: 'Saved', variant: 'default' },
    { name: 'Applied', status: 'Applied', variant: 'default' },
    { name: 'Interviewing', status: 'Interviewing', variant: 'warning' },
    { name: 'Offered', status: 'Offered', variant: 'success' },
    { name: 'Rejected', status: 'Rejected', variant: 'error' }
  ];

  getColumnApps(status: ApplicationStatus): JobApplication[] {
    return this.jobService.applications().filter(app => app.status === status);
  }

  drop(event: CdkDragDrop<JobApplication[]>, newStatus: ApplicationStatus) {
    if (event.previousContainer === event.container) {
      // Reordering within the same column (optional)
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      // Moving to a new column
      const item = event.previousContainer.data[event.previousIndex];
      // Simply trigger the status update. The signal reaction will automatically redraw the UI!
      this.jobService.updateStatus(item.id, newStatus);
    }
  }
}
