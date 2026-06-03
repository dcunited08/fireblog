import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { PostView } from './post-view';
import { BlogpostsService } from '../../services/blogposts.service';

describe('PostView', () => {
  let component: PostView;
  let fixture: ComponentFixture<PostView>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PostView],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { paramMap: of(convertToParamMap({ id: '1' })) },
        },
        {
          provide: BlogpostsService,
          useValue: {
            find: vi.fn().mockResolvedValue({
              key: 'first',
              id: 1,
              heading: 'First Post!!!',
              summary: 'Summary',
              body: '**Bold content**',
            }),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PostView);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('should create and render parsed markdown body', () => {
    expect(component).toBeTruthy();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h2')?.textContent).toContain('First Post!!!');
    expect(compiled.querySelector('strong')?.textContent).toBe('Bold content');
  });
});
