import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { marked } from 'marked';
import { BlogpostsService } from '../../services/blogposts.service';
import { Blogpost } from '../../models/blogpost.type';

@Component({
  selector: 'app-post-view',
  imports: [],
  templateUrl: './post-view.html',
  styleUrl: './post-view.css',
})
export class PostView implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly blogpostsService = inject(BlogpostsService);
  private readonly destroyRef = inject(DestroyRef);

  readonly post = signal<Blogpost | undefined>(undefined);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly parsedBody = signal('');

  ngOnInit() {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      void this.loadPost(params.get('id'));
    });
  }

  private async loadPost(idParam: string | null) {
    this.loading.set(true);
    this.error.set(null);
    this.post.set(undefined);
    this.parsedBody.set('');

    try {
      const numericId = idParam !== null ? Number(idParam) : Number.NaN;
      if (!Number.isNaN(numericId)) {
        const found = await this.blogpostsService.find(numericId);
        this.post.set(found);
        if (found?.body) {
          this.parsedBody.set(marked.parse(found.body, { async: false }));
        }
      }
    } catch (err) {
      console.error('Failed to load blog post', err);
      this.error.set('Failed to load blog post. Please try again later.');
    } finally {
      this.loading.set(false);
    }
  }
}
