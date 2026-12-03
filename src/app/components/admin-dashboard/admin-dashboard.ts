import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BlogpostsService } from '../../services/blogposts.service';
import { Blogpost } from '../../models/blogpost.type';

@Component({
  selector: 'app-admin-dashboard',
  imports: [FormsModule],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css',
})
export class AdminDashboard implements OnInit {
  private readonly blogpostsService = inject(BlogpostsService);

  readonly posts = signal<Blogpost[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly isEditing = signal(false);

  currentPost: Blogpost = { heading: '', summary: '', body: '' };

  async ngOnInit() {
    await this.loadPosts();
  }

  async loadPosts() {
    this.loading.set(true);
    this.error.set(null);
    try {
      const posts = await this.blogpostsService.findAll();
      posts.sort((a, b) => (b.id || 0) - (a.id || 0));
      this.posts.set(posts);
    } catch (err) {
      console.error('Failed to load blog posts', err);
      this.error.set('Failed to load blog posts. Please try again later.');
    } finally {
      this.loading.set(false);
    }
  }

  editPost(post: Blogpost) {
    this.currentPost = {
      ...post,
      summary: post.summary ?? '',
    };
    this.isEditing.set(true);
    this.error.set(null);
  }

  cancelEdit() {
    this.currentPost = { heading: '', summary: '', body: '' };
    this.isEditing.set(false);
    this.error.set(null);
  }

  async savePost() {
    if (!this.currentPost.heading.trim() || !this.currentPost.body.trim()) {
      this.error.set('Heading and body are required.');
      return;
    }

    this.saving.set(true);
    this.error.set(null);
    try {
      await this.blogpostsService.save(this.currentPost);
      this.cancelEdit();
      await this.loadPosts();
    } catch (err) {
      console.error('Failed to save blog post', err);
      this.error.set('Failed to save blog post. Make sure you are signed in with write access.');
    } finally {
      this.saving.set(false);
    }
  }

  async deletePost(post: Blogpost) {
    if (!post.key && post.id === undefined) {
      return;
    }
    if (!confirm(`Are you sure you want to delete "${post.heading}"?`)) {
      return;
    }

    this.error.set(null);
    try {
      await this.blogpostsService.delete(post);
      if (this.isEditing() && (this.currentPost.key ?? this.currentPost.id) === (post.key ?? post.id)) {
        this.cancelEdit();
      }
      await this.loadPosts();
    } catch (err) {
      console.error('Failed to delete blog post', err);
      this.error.set('Failed to delete blog post. Make sure you are signed in with write access.');
    }
  }
}
