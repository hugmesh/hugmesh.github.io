import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MachinesComponent } from './machines.component';

describe('MachinesComponent', () => {
  let fixture: ComponentFixture<MachinesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MachinesComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(MachinesComponent);
    fixture.detectChanges();
  });

  const el = (sel: string) => fixture.nativeElement.querySelector(sel) as HTMLElement;
  const all = (sel: string) => Array.from(fixture.nativeElement.querySelectorAll(sel)) as HTMLElement[];

  it('draws the hardware diagram as text, with a title and a description', () => {
    const svg = el('.diagram .win-body > svg');
    expect(svg).toBeTruthy();
    expect(svg.getAttribute('role')).toBe('img');
    expect(el('#topo-title').textContent).toContain('four-machine mesh');
    expect(el('#topo-desc').textContent).toContain('KEYS');
  });

  // The old phone frame showed a capture whose form ran off its right edge. The
  // sign-in picture must be the whole desktop capture.
  it('shows the whole desktop sign-in capture, not the cropped phone one', () => {
    const img = el('.login img') as HTMLImageElement;
    expect(img.getAttribute('src')).toBe('assets/img/captures/shot-login.jpg');
    expect(img.getAttribute('alt')).toBeTruthy();
    expect(fixture.nativeElement.innerHTML).not.toContain('login-phone');
  });

  it('gives every gallery capture a real src, an alt and a caption', () => {
    const figs = all('.gallery figure');
    expect(figs.length).toBe(fixture.componentInstance.gallery.length);
    for (const f of figs) {
      const img = f.querySelector('img')!;
      expect(img.getAttribute('src')).toMatch(/^assets\/img\/captures\//);
      expect(img.getAttribute('alt')?.trim()).toBeTruthy();
      expect(f.querySelector('figcaption')!.textContent!.trim()).toBeTruthy();
    }
  });

  it('keeps the window buttons out of the accessibility tree', () => {
    for (const bar of all('.win-bar')) {
      expect(bar.getAttribute('aria-hidden')).toBe('true');
    }
  });
});
