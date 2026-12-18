import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FooterComponent } from '../layout/footer.component';
import { MascotComponent, MOCHI_LICENSE_URL, MOCHI_PNG, MOCHI_SVG } from './mascot.component';

describe('MascotComponent', () => {
  it('shows the one artwork file, as decoration by default', () => {
    const f = TestBed.createComponent(MascotComponent);
    f.detectChanges();
    const img: HTMLImageElement = f.nativeElement.querySelector('img');
    expect(img.getAttribute('src')).toBe(MOCHI_SVG);
    expect(img.getAttribute('alt')).toBe('');
    expect(img.getAttribute('aria-hidden')).toBe('true');
  });

  it('is named when given a label', () => {
    const f = TestBed.createComponent(MascotComponent);
    f.componentRef.setInput('label', 'Mochi the dragon');
    f.detectChanges();
    const img: HTMLImageElement = f.nativeElement.querySelector('img');
    expect(img.getAttribute('alt')).toBe('Mochi the dragon');
    expect(img.hasAttribute('aria-hidden')).toBeFalse();
  });

  it('the footer credits Mochi under CC BY 4.0 and offers both files', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const f = TestBed.createComponent(FooterComponent);
    f.detectChanges();
    const credit: HTMLElement = f.nativeElement.querySelector('.mochi-credit');
    expect(credit.textContent).toContain('Mochi, the HugMesh dragon, by HugMesh contributors');
    const license = credit.querySelector<HTMLAnchorElement>('a[rel~="license"]')!;
    expect(license.getAttribute('href')).toBe(MOCHI_LICENSE_URL);
    const downloads = Array.from(credit.querySelectorAll<HTMLAnchorElement>('a[download]')).map((a) => a.getAttribute('href'));
    expect(downloads).toEqual([MOCHI_SVG, MOCHI_PNG]);
  });
});
