import { Injectable, InjectionToken, inject } from '@angular/core';
import { firebaseDb } from '../firebase.config';
import { ref, get, set, remove, child } from 'firebase/database';
import { Blogpost } from '../models/blogpost.type';

export interface BlogpostsDbAdapter {
  getAll(): Promise<Record<string, Blogpost> | null>;
  setPost(key: string, payload: Record<string, unknown>): Promise<void>;
  removePost(key: string): Promise<void>;
}

export const BLOGPOSTS_DB_ADAPTER = new InjectionToken<BlogpostsDbAdapter>(
  'BLOGPOSTS_DB_ADAPTER',
  {
    providedIn: 'root',
    factory: () => ({
      async getAll() {
        const snapshot = await get(child(ref(firebaseDb), 'blogposts'));
        return snapshot.exists() ? (snapshot.val() as Record<string, Blogpost>) : null;
      },
      async setPost(key: string, payload: Record<string, unknown>) {
        await set(ref(firebaseDb, `blogposts/${key}`), payload);
      },
      async removePost(key: string) {
        await remove(ref(firebaseDb, `blogposts/${key}`));
      },
    }),
  },
);

@Injectable({
  providedIn: 'root',
})
export class BlogpostsService {
  private readonly db = inject(BLOGPOSTS_DB_ADAPTER);

  async findAll(): Promise<Blogpost[]> {
    const data = await this.db.getAll();
    if (!data) {
      return [];
    }
    return Object.entries(data).map(([key, post]) => ({
      ...post,
      key,
    }));
  }

  async find(id: number): Promise<Blogpost | undefined> {
    const allPosts = await this.findAll();
    return allPosts.find((post) => post.id === id);
  }

  async save(post: Blogpost): Promise<void> {
    const id = post.id ?? Date.now();
    const key = post.key ?? String(id);
    const payload: Record<string, unknown> = {
      id,
      heading: post.heading,
      summary: post.summary ?? '',
      body: post.body,
    };
    if (post.timestamp !== undefined) {
      payload['timestamp'] = post.timestamp;
    }

    await this.db.setPost(key, payload);
  }

  async delete(post: Blogpost): Promise<void> {
    const key = post.key ?? (post.id !== undefined ? String(post.id) : undefined);
    if (!key) {
      return;
    }
    await this.db.removePost(key);
  }
}
