import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-input',
  standalone: true,
  template: `
    <div class="flex flex-col gap-1.5 w-full">
      @if (label) {
        <label class="text-sm font-medium text-ai-muted">{{ label }}</label>
      }
      <input
        [type]="type"
        [placeholder]="placeholder"
        class="flex h-10 w-full rounded-md border border-ai-border bg-ai-bg px-3 py-2 text-sm text-ai-text ring-offset-ai-surface file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-ai-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ai-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
      />
    </div>
  `
})
export class InputComponent {
  @Input() type = 'text';
  @Input() placeholder = '';
  @Input() label = '';
}
