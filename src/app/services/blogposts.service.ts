import { Injectable } from '@angular/core';
import { firebaseDb } from '../firebase.config';
import { ref, get, set, remove, child } from 'firebase/database';
import { Blogpost } from '../models/blogpost.type';

@Injectable({
  providedIn: 'root',
})
export class BlogpostsService {
  async findAll(): Promise<Blogpost[]> {
    const dbRef = ref(firebaseDb);
    const snapshot = await get(child(dbRef, 'blogposts'));
    if (snapshot.exists()) {
      const data = snapshot.val() as Record<string, Blogpost>;
      return Object.entries(data).map(([key, post]) => ({
        ...post,
        key,
      }));
    }
    return [];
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

    const postRef = ref(firebaseDb, `blogposts/${key}`);
    await set(postRef, payload);
  }

  async delete(post: Blogpost): Promise<void> {
    const key = post.key ?? (post.id !== undefined ? String(post.id) : undefined);
    if (!key) {
      return;
    }
    const postRef = ref(firebaseDb, `blogposts/${key}`);
    await remove(postRef);
  }
}
