import { Injectable, InjectionToken, computed, inject, signal } from '@angular/core';
import { OWNER_UID, firebaseAuth } from '../firebase.config';
import {
  signInWithPopup,
  TwitterAuthProvider,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';

export interface FirebaseAuthAdapter {
  getCurrentUser(): User | null;
  onAuthStateChanged(callback: (user: User | null) => void): () => void;
  signInWithTwitter(): Promise<User>;
  signOut(): Promise<void>;
}

export const FIREBASE_AUTH_ADAPTER = new InjectionToken<FirebaseAuthAdapter>(
  'FIREBASE_AUTH_ADAPTER',
  {
    providedIn: 'root',
    factory: () => ({
      getCurrentUser: () => firebaseAuth.currentUser,
      onAuthStateChanged: (callback) => onAuthStateChanged(firebaseAuth, callback),
      async signInWithTwitter() {
        const credential = await signInWithPopup(firebaseAuth, new TwitterAuthProvider());
        return credential.user;
      },
      signOut: () => signOut(firebaseAuth),
    }),
  },
);

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly auth = inject(FIREBASE_AUTH_ADAPTER);
  private readonly userSignal = signal<User | null>(this.auth.getCurrentUser());
  private readonly authReady: Promise<User | null>;

  readonly user = this.userSignal.asReadonly();
  readonly isLoggedIn = computed(() => this.userSignal() !== null);
  readonly isOwner = computed(() => this.userSignal()?.uid === OWNER_UID);

  constructor() {
    let resolveReady!: (user: User | null) => void;
    this.authReady = new Promise<User | null>((resolve) => {
      resolveReady = resolve;
    });

    let initialized = false;
    this.auth.onAuthStateChanged((user) => {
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

  async waitForOwner(): Promise<boolean> {
    await this.authReady;
    return this.isOwner();
  }

  async login(providerName: string): Promise<boolean> {
    if (providerName !== 'twitter') {
      return false;
    }

    try {
      const user = await this.auth.signInWithTwitter();
      this.userSignal.set(user);
      return true;
    } catch (error) {
      console.error('Login error', error);
      return false;
    }
  }

  async logout(): Promise<void> {
    await this.auth.signOut();
    this.userSignal.set(null);
  }
}
