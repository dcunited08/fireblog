import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BlogpostsService } from '../../services/blogposts.service';
import { Blogpost } from '../../models/blogpost.type';

@Component({
  selector: 'app-homepage',
  imports: [RouterLink],
  templateUrl: './homepage.html',
  styleUrl: './homepage.css',
})
export class Homepage implements OnInit {
  private readonly blogpostsService = inject(BlogpostsService);

  readonly posts = signal<Blogpost[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  async ngOnInit() {
    try {
      const posts = await this.blogpostsService.findAll();
      // Sort descending by id
      posts.sort((a, b) => (b.id || 0) - (a.id || 0));
      this.posts.set(posts);
    } catch (err) {
      console.error('Failed to load blog posts', err);
      this.error.set('Failed to load blog posts. Please try again later.');
    } finally {
      this.loading.set(false);
    }
  }
}
