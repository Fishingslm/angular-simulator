import { Directive, HostBinding, HostListener, Input, OnDestroy } from '@angular/core';

interface IGradientConfiguration {
  delay?: number;
  colors?: string[];
  thickness?: number;
}

@Directive({
  selector: '[appGradientBorder]',
})
export class GradientBorderDirective implements OnDestroy {

  @Input() GradientConfiguration: IGradientConfiguration = {};

  @HostBinding('class.gradient-border-active')
  isActive: boolean = false;

  @HostBinding('style.border')
  border: string | null = null;

  @HostBinding('style.--gradient-border-colors')
  gradientColors: string | null = null;

  private readonly defaultColors: string[] = ['#7C3AED', '#0EA5E9', '#EC4899'];
  private hoverTimerId: number | undefined;

  @HostListener('mouseenter')
  onMouseEnter(): void {
    this.clearTimer();

    this.hoverTimerId = window.setTimeout((): void => {
      this.hoverTimerId = undefined;

      const colors: string[] = this.GradientConfiguration.colors ?? this.defaultColors;
      const thickness: number = this.GradientConfiguration.thickness ?? 2;

      this.gradientColors = (colors.length >= 2 ? colors : this.defaultColors).join(', ');
      this.border = `${thickness}px solid transparent`;
      this.isActive = true;
    }, this.GradientConfiguration.delay ?? 1000);
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    this.clearTimer();
    this.isActive = false;
    this.border = null;
    this.gradientColors = null;
  }

  ngOnDestroy(): void {
    this.onMouseLeave();
  }

  private clearTimer(): void {
    window.clearTimeout(this.hoverTimerId);
    this.hoverTimerId = undefined;
  }

}