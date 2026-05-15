import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-badge',
  standalone: true,
  template: `
    <div [class]="'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ai-primary focus:ring-offset-2 ' + getVariantClasses()">
      <ng-content></ng-content>
    </div>
  `
})
export class BadgeComponent {
  @Input() variant: 'default' | 'success' | 'warning' | 'error' = 'default';

  getVariantClasses(): string {
    switch (this.variant) {
      case 'default': return 'border-transparent bg-ai-primary/20 text-ai-primary';
      case 'success': return 'border-transparent bg-emerald-500/20 text-emerald-400';
      case 'warning': return 'border-transparent bg-amber-500/20 text-amber-400';
      case 'error': return 'border-transparent bg-red-500/20 text-red-400';
      default: return '';
    }
  }
}
