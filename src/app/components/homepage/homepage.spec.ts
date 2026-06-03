import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { Homepage } from './homepage';
import { BlogpostsService } from '../../services/blogposts.service';
import { Blogpost } from '../../models/blogpost.type';

describe('Homepage', () => {
  let component: Homepage;
  let fixture: ComponentFixture<Homepage>;
  const mockPosts: Blogpost[] = [
    { key: 'first', id: 1, heading: 'First Post!!!', summary: 'Summary 1', body: 'Body 1' },
    { key: '2', id: 2, heading: 'Second Post', summary: 'Summary 2', body: 'Body 2' },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Homepage],
      providers: [
        provideRouter([]),
        {
          provide: BlogpostsService,
          useValue: { findAll: vi.fn().mockResolvedValue([...mockPosts]) },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Homepage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create and display posts sorted newest first', () => {
    expect(component).toBeTruthy();
    expect(component.posts().map((p) => p.id)).toEqual([2, 1]);
    const headings = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('h2'),
    ).map((el) => el.textContent?.trim());
    expect(headings).toEqual(['Second Post', 'First Post!!!']);
  });
});
