import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { vi } from 'vitest';
import { PostView } from './post-view';
import { BlogpostsService } from '../../services/blogposts.service';
import { Blogpost } from '../../models/blogpost.type';

describe('PostView', () => {
  async function setup(
    id: string | null,
    findImpl: (id: number) => Promise<Blogpost | undefined>,
  ): Promise<{
    fixture: ComponentFixture<PostView>;
    component: PostView;
    paramMap$: BehaviorSubject<ReturnType<typeof convertToParamMap>>;
    findSpy: ReturnType<typeof vi.fn>;
  }> {
    const paramMap$ = new BehaviorSubject(convertToParamMap(id !== null ? { id } : {}));
    const findSpy = vi.fn().mockImplementation(findImpl);

    await TestBed.configureTestingModule({
      imports: [PostView],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { paramMap: paramMap$.asObservable() },
        },
        {
          provide: BlogpostsService,
          useValue: { find: findSpy },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(PostView);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return { fixture, component, paramMap$, findSpy };
  }

  it('should create and render parsed markdown body', async () => {
    const { fixture, component } = await setup('1', async () => ({
      key: 'first',
      id: 1,
      heading: 'First Post!!!',
      summary: 'Summary',
      body: '**Bold content**',
    }));

    expect(component).toBeTruthy();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h2')?.textContent).toContain('First Post!!!');
    expect(compiled.querySelector('strong')?.textContent).toBe('Bold content');
  });

  it('should display Post not found when post does not exist', async () => {
    const { fixture } = await setup('999', async () => undefined);

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Post not found');
  });

  it('should handle non-numeric route id without calling find()', async () => {
    const { fixture, findSpy } = await setup('not-a-number', async () => undefined);

    expect(findSpy).not.toHaveBeenCalled();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Post not found');
  });

  it('should display error alert when fetching post fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { fixture, component } = await setup('1', async () => {
      throw new Error('db failure');
    });

    expect(component.loading()).toBe(false);
    expect((fixture.nativeElement as HTMLElement).querySelector('.alert-danger')?.textContent).toContain(
      'Failed to load blog post',
    );
  });
});
