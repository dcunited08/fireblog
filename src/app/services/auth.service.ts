import { Injectable, computed, signal } from '@angular/core';
import { firebaseAuth } from '../firebase.config';
import {
  signInWithPopup,
  TwitterAuthProvider,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly userSignal = signal<User | null>(firebaseAuth.currentUser);
  private readonly authReady: Promise<User | null>;

  readonly user = this.userSignal.asReadonly();
  readonly isLoggedIn = computed(() => this.userSignal() !== null);

  constructor() {
    let resolveReady!: (user: User | null) => void;
    this.authReady = new Promise<User | null>((resolve) => {
      resolveReady = resolve;
    });

    let initialized = false;
    onAuthStateChanged(firebaseAuth, (user) => {
      this.userSignal.set(user);
      if (!initialized) {
        initialized = true;
        resolveReady(user);
      }
    });
  }

  async waitForAuthState(): Promise<boolean> {
    await this.authReady;
    return this.isLoggedIn();
  }

  async login(providerName: string): Promise<boolean> {
    if (providerName !== 'twitter') {
      return false;
    }

    try {
      const credential = await signInWithPopup(firebaseAuth, new TwitterAuthProvider());
      this.userSignal.set(credential.user);
      return true;
    } catch (error) {
      console.error('Login error', error);
      return false;
    }
  }

  async logout(): Promise<void> {
    await signOut(firebaseAuth);
    this.userSignal.set(null);
  }
}
