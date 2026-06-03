import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { AdminDashboard } from './admin-dashboard';
import { BlogpostsService } from '../../services/blogposts.service';
import { Blogpost } from '../../models/blogpost.type';

describe('AdminDashboard', () => {
  let component: AdminDashboard;
  let fixture: ComponentFixture<AdminDashboard>;
  const samplePost: Blogpost = {
    key: 'first',
    id: 1,
    heading: 'First Post!!!',
    summary: 'Summary',
    body: 'Body',
  };
  const blogpostsServiceMock = {
    findAll: vi.fn().mockResolvedValue([samplePost]),
    save: vi.fn().mockResolvedValue(undefined),
    delete: vi.fn().mockResolvedValue(undefined),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    blogpostsServiceMock.findAll.mockResolvedValue([samplePost]);

    await TestBed.configureTestingModule({
      imports: [AdminDashboard],
      providers: [{ provide: BlogpostsService, useValue: blogpostsServiceMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminDashboard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create and load posts', () => {
    expect(component).toBeTruthy();
    expect(component.posts().length).toBe(1);
  });

  it('should preserve Firebase key when editing and saving a post', async () => {
    component.editPost(samplePost);
    component.currentPost.heading = 'Updated Title';
    await component.savePost();

    expect(blogpostsServiceMock.save).toHaveBeenCalledWith(
      expect.objectContaining({ key: 'first', id: 1, heading: 'Updated Title' }),
    );
  });

  it('should pass full post object (including key) when deleting', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    await component.deletePost(samplePost);

    expect(blogpostsServiceMock.delete).toHaveBeenCalledWith(samplePost);
  });
});
