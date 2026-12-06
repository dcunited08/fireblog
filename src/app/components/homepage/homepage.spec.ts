import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { Homepage } from './homepage';
import { BlogpostsService } from '../../services/blogposts.service';
import { Blogpost } from '../../models/blogpost.type';

describe('Homepage', () => {
  const mockPosts: Blogpost[] = [
    { key: 'first', id: 1, heading: 'First Post!!!', summary: 'Summary 1', body: 'Body 1' },
    { key: '2', id: 2, heading: 'Second Post', summary: 'Summary 2', body: 'Body 2' },
  ];

  async function setup(findAllImpl: () => Promise<Blogpost[]>): Promise<{
    fixture: ComponentFixture<Homepage>;
    component: Homepage;
  }> {
    await TestBed.configureTestingModule({
      imports: [Homepage],
      providers: [
        provideRouter([]),
        {
          provide: BlogpostsService,
          useValue: { findAll: vi.fn().mockImplementation(findAllImpl) },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(Homepage);
    const component = fixture.componentInstance;
    await fixture.whenStable();
    return { fixture, component };
  }

  it('should create and display posts sorted newest first', async () => {
    const { fixture, component } = await setup(async () => [...mockPosts]);

    expect(component).toBeTruthy();
    expect(component.loading()).toBe(false);
    expect(component.posts().map((p) => p.id)).toEqual([2, 1]);
    const headings = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('h2'),
    ).map((el) => el.textContent?.trim());
    expect(headings).toEqual(['Second Post', 'First Post!!!']);
  });

  it('should show empty-state message when no posts exist', async () => {
    const { fixture } = await setup(async () => []);

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('No posts found');
  });

  it('should show error alert when loading posts fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { fixture, component } = await setup(async () => {
      throw new Error('network error');
    });

    expect(component.loading()).toBe(false);
    expect(component.error()).toContain('Failed to load blog posts');
    expect((fixture.nativeElement as HTMLElement).querySelector('.alert-danger')?.textContent).toContain(
      'Failed to load blog posts',
    );
  });
});
