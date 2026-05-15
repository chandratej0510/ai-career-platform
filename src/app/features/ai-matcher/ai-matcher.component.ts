import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AiService, MatchResponse } from '../../core/services/ai.service';
import { CardComponent } from '../../shared/components/ui/card/card.component';
import { ButtonComponent } from '../../shared/components/ui/button/button.component';
import { BadgeComponent } from '../../shared/components/ui/badge/badge.component';

@Component({
  selector: 'app-ai-matcher',
  standalone: true,
  imports: [FormsModule, CardComponent, ButtonComponent, BadgeComponent],
  template: `
    <div class="flex flex-col h-full py-8 animate-fade-in-up">
      <div class="mb-8">
        <h1 class="text-3xl font-extrabold tracking-tight text-white mb-2 flex items-center gap-3">
          <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-ai-primary"><path d="M2 12h4l2-9 5 18 3-10h4"></path></svg>
          AI Resume Matcher
        </h1>
        <p class="text-ai-muted">Leverage semantic NLP embeddings to analyze your fit for a role.</p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <!-- Inputs -->
        <div class="space-y-6">
          <app-card customClass="p-6">
            <h3 class="font-bold text-white mb-4">Your Resume (PDF)</h3>
            <div class="w-full h-48 bg-ai-bg border border-ai-border border-dashed rounded-lg flex flex-col items-center justify-center p-4 relative hover:border-ai-primary/50 transition-colors cursor-pointer" (click)="fileInput.click()">
              <input #fileInput type="file" accept=".pdf" class="hidden" (change)="onFileSelected($event)">
              @if (resumeFile) {
                <div class="text-center animate-fade-in-up">
                  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mx-auto mb-2 text-ai-primary"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                  <p class="font-medium text-white">{{ resumeFile.name }}</p>
                  <p class="text-xs text-ai-muted mt-1">{{ (resumeFile.size / 1024 / 1024).toFixed(2) }} MB</p>
                </div>
              } @else {
                <div class="text-center">
                  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mx-auto mb-2 text-ai-muted"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                  <p class="font-medium text-white mb-1">Click to upload Resume</p>
                  <p class="text-xs text-ai-muted">PDF files only</p>
                </div>
              }
            </div>
          </app-card>

          <app-card customClass="p-6">
            <h3 class="font-bold text-white mb-4">Job Description</h3>
            <textarea 
              [(ngModel)]="jobDescription" 
              class="w-full h-48 bg-ai-bg border border-ai-border rounded-lg p-4 text-sm text-ai-text focus:ring-2 focus:ring-ai-primary outline-none resize-none font-mono placeholder:text-ai-muted/50"
              placeholder="Paste the job description here..."></textarea>
          </app-card>

          <app-button 
            variant="primary" 
            customClass="w-full h-14 text-lg shadow-[0_0_20px_rgba(99,102,241,0.3)] relative overflow-hidden group"
            (click)="analyze()"
            [disabled]="isAnalyzing() || !resumeFile || !jobDescription">
            
            @if (isAnalyzing()) {
              <span class="flex items-center justify-center gap-3">
                <svg class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                Processing NLP Embeddings...
              </span>
            } @else {
              <span class="flex items-center justify-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20"></path><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
                Run Semantic Analysis
              </span>
            }
          </app-button>
        </div>

        <!-- Results -->
        <div class="space-y-6">
          @if (result()) {
            <app-card customClass="p-8 border-ai-primary/30 bg-gradient-to-br from-ai-surface to-ai-primary/10 relative overflow-hidden animate-fade-in-up">
              <div class="absolute top-0 right-0 w-32 h-32 bg-ai-primary/20 blur-[50px] rounded-full pointer-events-none"></div>
              
              <h2 class="text-2xl font-black text-white mb-8">Intelligence Report</h2>
              
              <div class="flex items-center gap-6 mb-8">
                <div class="relative w-28 h-28 flex items-center justify-center rounded-full border-4 border-ai-bg bg-ai-surface shadow-[0_0_20px_rgba(99,102,241,0.5)]">
                  <svg class="absolute inset-0 w-full h-full -rotate-90">
                    <circle cx="52" cy="52" r="52" fill="none" stroke="var(--color-ai-border)" stroke-width="8" transform="translate(4,4)"></circle>
                    <circle cx="52" cy="52" r="52" fill="none" stroke="var(--color-ai-primary)" stroke-width="8" stroke-dasharray="326" [attr.stroke-dashoffset]="326 - (326 * result()!.match_percentage) / 100" class="transition-all duration-1000 ease-out" transform="translate(4,4)"></circle>
                  </svg>
                  <div class="flex flex-col items-center">
                    <span class="text-3xl font-black text-white">{{ result()!.match_percentage }}%</span>
                    <span class="text-[10px] text-ai-muted">MATCH</span>
                  </div>
                </div>
                <div>
                  <p class="text-sm text-ai-muted mb-1 uppercase tracking-wider font-semibold">Detected Role</p>
                  <div class="flex flex-col gap-2">
                    <h3 class="text-2xl font-bold text-white leading-tight">{{ result()!.detected_role }}</h3>
                    <div class="flex items-center">
                      <app-badge [variant]="result()!.role_confidence === 'High' ? 'success' : 'warning'">{{ result()!.role_confidence }} Confidence</app-badge>
                    </div>
                  </div>
                </div>
              </div>

              <div class="space-y-6">
                <div>
                  <h4 class="text-sm font-bold text-white mb-3 flex items-center gap-2 uppercase tracking-wide">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-ai-primary"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                    AI Insights
                  </h4>
                  <ul class="space-y-2">
                    @for (insight of result()!.insights; track $index) {
                      <li class="text-sm text-ai-muted bg-ai-bg/60 p-3 rounded-lg border border-ai-border/50 shadow-sm">{{ insight }}</li>
                    }
                  </ul>
                </div>

                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <h4 class="text-sm font-bold text-white mb-3 text-emerald-400">Verified Skills</h4>
                    <div class="flex flex-wrap gap-2">
                      @for (skill of result()!.overlapping_skills; track skill) {
                        <span class="px-2 py-1 text-xs font-mono rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">{{ skill }}</span>
                      } @empty {
                        <span class="text-xs text-ai-muted">None detected.</span>
                      }
                    </div>
                  </div>
                  <div>
                    <h4 class="text-sm font-bold text-white mb-3 text-amber-400">Missing Skills</h4>
                    <div class="flex flex-wrap gap-2">
                      @for (skill of result()!.missing_skills; track skill) {
                        <span class="px-2 py-1 text-xs font-mono rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">{{ skill }}</span>
                      } @empty {
                        <span class="text-xs text-ai-muted">You have all required skills!</span>
                      }
                    </div>
                  </div>
                </div>
              </div>
            </app-card>
          } @else if (!isAnalyzing()) {
            <div class="h-full min-h-[500px] border-2 border-dashed border-ai-border/50 rounded-xl flex flex-col items-center justify-center text-ai-muted p-8 text-center bg-ai-surface/20">
              <div class="w-20 h-20 rounded-full bg-ai-surface flex items-center justify-center mb-6 border border-ai-border">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-ai-primary opacity-50"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
              </div>
              <h3 class="text-xl font-bold text-white mb-2">Awaiting Data</h3>
              <p class="text-sm max-w-sm">Paste your resume and a job description, then run the analyzer to see semantic matching and extracted NLP insights.</p>
            </div>
          }
        </div>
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
export class AiMatcherComponent {
  aiService = inject(AiService);

  resumeFile: File | null = null;
  jobDescription = '';
  
  isAnalyzing = signal(false);
  result = signal<MatchResponse | null>(null);

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file && file.type === 'application/pdf') {
      this.resumeFile = file;
    } else {
      alert('Please upload a valid PDF file.');
    }
  }

  async analyze() {
    if (!this.resumeFile || !this.jobDescription) return;
    
    this.isAnalyzing.set(true);
    try {
      const res = await this.aiService.analyzeMatch(this.resumeFile, this.jobDescription);
      this.result.set(res);
    } catch (e: any) {
      alert('Failed to connect to Python backend! Make sure you are running the FastAPI server on port 8001. Error: ' + e.message);
    } finally {
      this.isAnalyzing.set(false);
    }
  }
}
