import { TestBed } from '@angular/core/testing';
import { MochiSceneComponent } from './mochi-scene.component';

describe('MochiSceneComponent', () => {
  function render(section: string): HTMLElement {
    const f = TestBed.createComponent(MochiSceneComponent);
    f.componentRef.setInput('section', section);
    f.detectChanges();
    return f.nativeElement as HTMLElement;
  }

  it("shows the section's scene", () => {
    const el = render('troubleshooting');
    expect(el.querySelector('.mochi-scene.mochi-sweep')).not.toBeNull();
    expect(el.querySelector('.mochi-says')?.textContent).toContain('Mochi');
  });

  it('says the same thing every time for the same section', () => {
    expect(render('games').querySelector('.mochi-says')?.textContent).toBe(
      render('games').querySelector('.mochi-says')?.textContent,
    );
  });

  it('draws nothing for a section it does not know', () => {
    expect(render('no-such-section').querySelector('.mochi-scene')).toBeNull();
  });
});
