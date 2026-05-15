import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-button',
  standalone: true,
  template: `
    <button
      [disabled]="disabled"
      [class]="'inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ai-primary disabled:pointer-events-none disabled:opacity-50 cursor-pointer ' + getVariantClasses() + ' ' + getSizeClasses() + ' ' + customClass"
    >
      <ng-content></ng-content>
    </button>
  `
})
export class ButtonComponent {
  @Input() variant: 'primary' | 'secondary' | 'outline' | 'ghost' = 'primary';
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
  @Input() customClass = '';
  @Input() disabled = false;

  getVariantClasses(): string {
    switch (this.variant) {
      case 'primary': return 'bg-ai-primary text-white hover:bg-ai-primary/90 shadow-lg shadow-ai-primary/20 border border-transparent';
      case 'secondary': return 'bg-ai-surface text-ai-text hover:bg-ai-surface/80 border border-ai-border';
      case 'outline': return 'border border-ai-border bg-transparent hover:bg-ai-surface text-ai-text';
      case 'ghost': return 'hover:bg-ai-surface text-ai-text border border-transparent';
      default: return '';
    }
  }

  getSizeClasses(): string {
    switch (this.size) {
      case 'sm': return 'h-8 px-3 text-xs';
      case 'md': return 'h-10 px-4 py-2 text-sm';
      case 'lg': return 'h-12 px-8 text-base';
      default: return '';
    }
  }
}
