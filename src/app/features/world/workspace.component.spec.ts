import { TestBed } from '@angular/core/testing';
import { WorkspaceComponent } from './workspace.component';
import { projects } from './projects';
describe('Inkvale OS', () => {
  // O cenário com o teclado pertence ao componente pai.
  beforeEach(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    spyOnProperty(media, 'matches').and.returnValue(true);
    spyOn(window, 'matchMedia').and.returnValue(media);
  });

  it('amplia a imagem selecionada e preserva o projeto ao fechar', () => {
    const fixture = TestBed.createComponent(WorkspaceComponent);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    host.querySelector<HTMLButtonElement>('.folder')!.click();
    fixture.detectChanges();
    host.querySelector<HTMLButtonElement>('.tools button:last-of-type')!.click();
    fixture.detectChanges();
    const viewer = host.querySelector<HTMLDialogElement>('.viewer')!;
    const preview = host.querySelector<HTMLImageElement>('#preview')!;
    host.querySelector<HTMLButtonElement>('.viewport')!.click();
    expect(viewer.open).toBeTrue();
    expect(viewer.querySelector('img')?.src).toBe(preview.src);
    viewer.querySelector('button')!.click();
    expect(viewer.open).toBeFalse();
    expect(host.querySelector('#preview')).toBe(preview);
  });

  it('abre o último projeto de um catálogo extenso sem depender do nome nem de diagramas', () => {
    const fixture = TestBed.createComponent(WorkspaceComponent);
    const catalog = Array.from({ length: 20 }, (_, i) => ({
      ...projects[0],
      id: String(i),
      name: 'Exemplo ' + i,
      diagram: undefined,
    }));
    fixture.componentRef.setInput('catalog', catalog);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const folders = host.querySelectorAll<HTMLButtonElement>('.folder');
    expect(folders.length).toBe(20);
    folders[19].click();
    fixture.detectChanges();
    expect(host.querySelector('.chalk h2')?.textContent).toBe('Exemplo 19');
    expect(host.querySelector('.sketch')).toBeNull();
    host.querySelector<HTMLButtonElement>('.folders')!.click();
    fixture.detectChanges();
    expect(document.activeElement?.textContent).toContain('Exemplo 19');
  });
});
