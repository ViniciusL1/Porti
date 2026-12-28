import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
describe('Mirante', () => {
  it('mantém a posição ao selecionar a seção atual', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const scroll = spyOn(window, 'scrollTo');
    root.querySelector<HTMLAnchorElement>('nav [aria-current]')!.click();
    expect(scroll).not.toHaveBeenCalled();
    expect(root.querySelector('main')!.inert).toBeFalse();
    fixture.destroy();
  });
  it('monta a paisagem e o perfil e permite navegar nos projetos', async () => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    spyOnProperty(media, 'matches').and.returnValue(true);
    spyOn(window, 'matchMedia').and.returnValue(media);
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector('h1')?.textContent?.trim()).toBe('Vinicius');
    expect(root.querySelectorAll('.tree').length).toBeGreaterThan(0);
    expect(
      root.querySelectorAll('#about address a[href^="https://"]').length,
    ).toBe(2);
    const social = Array.from(
      root.querySelectorAll('.invite address a'),
      (link) => link.textContent?.trim().replace(' ↗', ''),
    );
    expect(social).toEqual(
      jasmine.arrayWithExactContents(['GitHub', 'LinkedIn', 'CV']),
    );
    const expectCv = (file: string) => {
      for (const section of ['#about', '.invite']) {
        const cv = root.querySelector(section + ' address a[href$=".pdf"]');
        expect(cv?.getAttribute('href')).toBe('assets/about/' + file);
      }
    };
    const click = (selector: string) => {
      root.querySelector<HTMLButtonElement>(selector)!.click();
      fixture.detectChanges();
    };
    expect(root.querySelectorAll('.folder').length).toBe(2);
    expect(root.querySelector('.terminal button, .terminal a')).toBeNull();
    click('.folder');
    click('.tools button:last-of-type');
    expect(root.querySelector<HTMLImageElement>('#preview')!.src).toContain(
      'about.webp',
    );
    click('.folders');
    click('.folder:last-child');
    expect(root.querySelector('.chalk h2')?.textContent).toBe('Branchory');
    expect(root.querySelector<HTMLAnchorElement>('.display a')!.href).toBe(
      'https://github.com/ViniciusL1/Branchory',
    );
    click('.tools button:last-of-type');
    click('.language button:last-child');
    expect(document.documentElement.lang).toBe('en');
    expectCv('curEN.pdf');
    expect(root.querySelector('.chalk h2')?.textContent).toBe('Branchory');
    expect(root.querySelector<HTMLImageElement>('#preview')!.src).toContain(
      'project.webp',
    );
    click('.language button:first-child');
    expect(document.documentElement.lang).toBe('pt-BR');
    expectCv('curPT.pdf');
    click('.folders');
    expect(root.querySelector('.welcome')).not.toBeNull();
    fixture.destroy();
  });
});
