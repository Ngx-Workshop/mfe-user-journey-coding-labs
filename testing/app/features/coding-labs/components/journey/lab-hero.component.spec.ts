import { TestBed } from '@angular/core/testing';
import { LabHeroComponent } from '../../../../../../src/app/features/coding-labs/components/journey/lab-hero.component';
import { attempt, lab } from '../../../../../fixtures/labs';

describe('Coding Labs hero', () => {
  it('starts the featured lab or resumes the owned attempt', () => {
    const fixture = TestBed.createComponent(LabHeroComponent);
    fixture.componentRef.setInput('lab', lab);
    fixture.componentRef.setInput('first', true);
    const start = spyOn(fixture.componentInstance.start, 'emit');
    const resume = spyOn(fixture.componentInstance.resume, 'emit');
    const host: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();
    expect(host.querySelector('h1')?.textContent).toContain('Your first coding lab');
    host.querySelector('button')!.click();
    expect(start).toHaveBeenCalledOnceWith(lab.labId);
    fixture.componentRef.setInput('attempt', attempt);
    fixture.componentRef.setInput('first', false);
    fixture.detectChanges();
    expect(host.querySelector('h1')?.textContent).toContain(attempt.title);
    host.querySelector('button')!.click();
    expect(resume).toHaveBeenCalledOnceWith(attempt);
    fixture.componentRef.setInput('busy', true);
    fixture.detectChanges();
    expect(host.querySelector('button')!.disabled).toBeTrue();
  });

  it('uses the correct decorative studio artwork in all four modes', () => {
    const fixture = TestBed.createComponent(LabHeroComponent);
    fixture.componentRef.setInput('lab', lab);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const art = host.querySelector('ngx-lab-hero-art')!;
    expect(art.getAttribute('aria-hidden')).toBe('true');
    for (const family of ['academy', 'rewind']) {
      for (const mode of ['light', 'dark']) {
        host.setAttribute('data-ngx-theme',family + '-' + mode);
        const visible = Array.from(art.children).filter(el => getComputedStyle(el).display !== 'none');
        expect(visible.length).toBe(1);
        expect(visible[0].className).toContain(family);
        expect(visible[0].children.length).toBe(family === 'academy' ? 7 : 10);
        const masks = Array.from(visible[0].children).filter(el => getComputedStyle(el).maskImage.includes('group.svg'));
        expect(masks.length).toBe(family === 'academy' ? 0 : 1);
      }
    }
  });
});
