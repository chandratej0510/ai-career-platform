import { Component, inject, computed, ElementRef, ViewChild, AfterViewInit, effect } from '@angular/core';
import { Chart, registerables } from 'chart.js';
import { JobApplicationService } from '../../core/services/job-application.service';
import { CardComponent } from '../../shared/components/ui/card/card.component';

Chart.register(...registerables);

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CardComponent],
  template: `
    <div class="flex flex-col h-full py-8 animate-fade-in-up">
      <div class="mb-8">
        <h1 class="text-3xl font-extrabold tracking-tight text-white mb-2">Analytics</h1>
        <p class="text-ai-muted">Insights into your job search pipeline.</p>
      </div>

      <!-- Key Metrics -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <app-card customClass="p-6 border-ai-primary/20 bg-gradient-to-br from-ai-surface to-ai-primary/5">
          <p class="text-sm text-ai-muted mb-1">Total Applications</p>
          <p class="text-4xl font-black text-white">{{ totalApps() }}</p>
        </app-card>
        
        <app-card customClass="p-6 border-ai-accent/20 bg-gradient-to-br from-ai-surface to-ai-accent/5">
          <p class="text-sm text-ai-muted mb-1">Interview Rate</p>
          <p class="text-4xl font-black text-ai-primary">{{ interviewRate() }}%</p>
        </app-card>
        
        <app-card customClass="p-6 border-emerald-500/20 bg-gradient-to-br from-ai-surface to-emerald-500/5">
          <p class="text-sm text-ai-muted mb-1">Offers Received</p>
          <p class="text-4xl font-black text-emerald-400">{{ offerCount() }}</p>
        </app-card>
        
        <app-card customClass="p-6 border-amber-500/20 bg-gradient-to-br from-ai-surface to-amber-500/5">
          <p class="text-sm text-ai-muted mb-1">Avg Match Score</p>
          <p class="text-4xl font-black text-amber-400">{{ avgMatchScore() }}%</p>
        </app-card>
      </div>

      <!-- Charts -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <app-card customClass="p-6 flex flex-col items-center min-h-[400px]">
          <h3 class="font-bold text-white mb-6 w-full text-left">Pipeline by Status</h3>
          <div class="relative w-full max-w-[300px] aspect-square m-auto">
            <canvas #statusChartCanvas></canvas>
          </div>
        </app-card>

        <app-card customClass="p-6 min-h-[400px]">
          <h3 class="font-bold text-white mb-6">Recent Activity</h3>
          <div class="space-y-4">
            @for (app of recentApps(); track app.id) {
              <div class="flex justify-between items-center p-4 rounded-lg bg-ai-bg/50 border border-ai-border/50 hover:border-ai-primary/30 transition-colors">
                <div>
                  <p class="font-bold text-white text-sm mb-1">{{ app.role }}</p>
                  <p class="text-xs text-ai-muted">{{ app.company }}</p>
                </div>
                <div class="text-right">
                  <span class="text-xs font-mono px-2.5 py-1 rounded-full border border-ai-border bg-ai-surface text-ai-text">{{ app.status }}</span>
                  <p class="text-[10px] text-ai-muted mt-2">{{ app.appliedDate }}</p>
                </div>
              </div>
            } @empty {
              <div class="h-40 flex flex-col items-center justify-center text-ai-muted text-sm border border-dashed border-ai-border rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mb-2 opacity-50"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                No recent activity.
              </div>
            }
          </div>
        </app-card>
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
  `]
})
export class AnalyticsComponent implements AfterViewInit {
  jobService = inject(JobApplicationService);

  @ViewChild('statusChartCanvas') statusChartCanvas!: ElementRef<HTMLCanvasElement>;
  chartInstance: Chart | null = null;

  // Computed metrics
  totalApps = computed(() => this.jobService.applications().length);
  
  interviewRate = computed(() => {
    const apps = this.jobService.applications();
    if (apps.length === 0) return 0;
    const interviewing = apps.filter(a => a.status === 'Interviewing' || a.status === 'Offered').length;
    return Math.round((interviewing / apps.length) * 100);
  });

  offerCount = computed(() => this.jobService.applications().filter(a => a.status === 'Offered').length);

  avgMatchScore = computed(() => {
    const apps = this.jobService.applications().filter(a => a.matchScore);
    if (apps.length === 0) return 0;
    const sum = apps.reduce((acc, curr) => acc + (curr.matchScore || 0), 0);
    return Math.round(sum / apps.length);
  });

  recentApps = computed(() => {
    return [...this.jobService.applications()]
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 5);
  });

  constructor() {
    effect(() => {
      // Re-render chart when data changes
      const apps = this.jobService.applications();
      if (this.chartInstance) {
        this.updateChartData();
      }
    });
  }

  ngAfterViewInit() {
    // Need a tiny timeout to ensure canvas is fully rendered before Chart.js attaches to it
    setTimeout(() => {
      this.createChart();
    }, 0);
  }

  createChart() {
    if (!this.statusChartCanvas) return;

    const ctx = this.statusChartCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    this.chartInstance = new Chart(ctx, {
      type: 'doughnut',
      data: this.getChartData(),
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { 
              color: '#f3f4f6', 
              padding: 20,
              font: {
                family: 'Inter, sans-serif',
                size: 12
              }
            }
          }
        },
        cutout: '75%'
      }
    });
  }

  updateChartData() {
    if (!this.chartInstance) return;
    this.chartInstance.data = this.getChartData();
    this.chartInstance.update();
  }

  getChartData() {
    const apps = this.jobService.applications();
    const counts = {
      Saved: apps.filter(a => a.status === 'Saved').length,
      Applied: apps.filter(a => a.status === 'Applied').length,
      Interviewing: apps.filter(a => a.status === 'Interviewing').length,
      Offered: apps.filter(a => a.status === 'Offered').length,
      Rejected: apps.filter(a => a.status === 'Rejected').length,
    };

    return {
      labels: ['Saved', 'Applied', 'Interviewing', 'Offered', 'Rejected'],
      datasets: [{
        data: [counts.Saved, counts.Applied, counts.Interviewing, counts.Offered, counts.Rejected],
        backgroundColor: [
          '#6366f1', // Primary (Saved)
          '#38bdf8', // Light Blue (Applied)
          '#f59e0b', // Warning (Interviewing)
          '#10b981', // Success (Offered)
          '#ef4444'  // Error (Rejected)
        ],
        hoverOffset: 4,
        borderWidth: 0
      }]
    };
  }
}
