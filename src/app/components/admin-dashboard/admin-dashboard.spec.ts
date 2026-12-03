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
    findAll: vi.fn<() => Promise<Blogpost[]>>(),
    save: vi.fn<(post: Blogpost) => Promise<void>>(),
    delete: vi.fn<(post: Blogpost) => Promise<void>>(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    blogpostsServiceMock.findAll.mockResolvedValue([samplePost]);
    blogpostsServiceMock.save.mockResolvedValue(undefined);
    blogpostsServiceMock.delete.mockResolvedValue(undefined);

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
    expect(component.isEditing()).toBe(false);
  });

  it('should reject saving when heading or body is blank', async () => {
    component.currentPost = { heading: '   ', summary: '', body: '' };
    await component.savePost();

    expect(blogpostsServiceMock.save).not.toHaveBeenCalled();
    expect(component.error()).toContain('Heading and body are required');
  });

  it('should surface an error when saving fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    blogpostsServiceMock.save.mockRejectedValueOnce(new Error('permission denied'));
    component.currentPost = { heading: 'New', summary: 'Sum', body: 'Body' };

    await component.savePost();

    expect(component.saving()).toBe(false);
    expect(component.error()).toContain('Failed to save blog post');
  });

  it('should reset form state on cancelEdit()', () => {
    component.editPost(samplePost);
    expect(component.isEditing()).toBe(true);

    component.cancelEdit();
    expect(component.isEditing()).toBe(false);
    expect(component.currentPost).toEqual({ heading: '', summary: '', body: '' });
  });

  it('should pass full post object (including key) when deleting and cancel edit if active', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    component.editPost(samplePost);

    await component.deletePost(samplePost);

    expect(blogpostsServiceMock.delete).toHaveBeenCalledWith(samplePost);
    expect(component.isEditing()).toBe(false);
  });

  it('should not delete when confirmation is declined or post has no key/id', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    await component.deletePost(samplePost);
    expect(blogpostsServiceMock.delete).not.toHaveBeenCalled();

    await component.deletePost({ heading: 'Unsaved', body: 'Body' });
    expect(blogpostsServiceMock.delete).not.toHaveBeenCalled();
  });

  it('should surface errors when loading or deleting posts fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    blogpostsServiceMock.findAll.mockRejectedValueOnce(new Error('load error'));
    await component.loadPosts();
    expect(component.error()).toContain('Failed to load blog posts');

    vi.spyOn(window, 'confirm').mockReturnValue(true);
    blogpostsServiceMock.delete.mockRejectedValueOnce(new Error('delete error'));
    await component.deletePost(samplePost);
    expect(component.error()).toContain('Failed to delete blog post');
  });
});
