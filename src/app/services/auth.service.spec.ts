import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import type { User } from 'firebase/auth';
import {
  AuthService,
  FIREBASE_AUTH_ADAPTER,
  FirebaseAuthAdapter,
} from './auth.service';
import { OWNER_UID } from '../firebase.config';

describe('AuthService', () => {
  type AuthCallback = (user: User | null) => void;
  let authCallback: AuthCallback | undefined;
  const fakeUser = { uid: 'user-123', displayName: 'Daniel' } as User;

  const authAdapterMock: FirebaseAuthAdapter = {
    getCurrentUser: vi.fn(),
    onAuthStateChanged: vi.fn(),
    signInWithTwitter: vi.fn(),
    signOut: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    authCallback = undefined;
    vi.mocked(authAdapterMock.getCurrentUser).mockReturnValue(null);
    vi.mocked(authAdapterMock.onAuthStateChanged).mockImplementation((cb) => {
      authCallback = cb;
      return vi.fn();
    });

    TestBed.configureTestingModule({
      providers: [{ provide: FIREBASE_AUTH_ADAPTER, useValue: authAdapterMock }],
    });
  });

  it('registers a single auth listener and resolves waitForAuthState on initial callback', async () => {
    const service = TestBed.inject(AuthService);

    expect(authAdapterMock.onAuthStateChanged).toHaveBeenCalledTimes(1);
    expect(service.isLoggedIn()).toBe(false);

    const readyPromise = service.waitForAuthState();
    authCallback?.(fakeUser);

    expect(await readyPromise).toBe(true);
    expect(service.user()).toEqual(fakeUser);
    expect(service.isLoggedIn()).toBe(true);

    // Subsequent auth changes update signals without adding listeners
    authCallback?.(null);
    expect(service.isLoggedIn()).toBe(false);
    expect(authAdapterMock.onAuthStateChanged).toHaveBeenCalledTimes(1);
  });

  it('logs in with Twitter and updates user signal', async () => {
    const service = TestBed.inject(AuthService);
    vi.mocked(authAdapterMock.signInWithTwitter).mockResolvedValue(fakeUser);

    const result = await service.login('twitter');

    expect(result).toBe(true);
    expect(authAdapterMock.signInWithTwitter).toHaveBeenCalledTimes(1);
    expect(service.user()).toEqual(fakeUser);
    expect(service.isLoggedIn()).toBe(true);
  });

  it('returns false for unsupported providers', async () => {
    const service = TestBed.inject(AuthService);

    const result = await service.login('github');

    expect(result).toBe(false);
    expect(authAdapterMock.signInWithTwitter).not.toHaveBeenCalled();
  });

  it('returns false and logs error when signInWithTwitter fails', async () => {
    const service = TestBed.inject(AuthService);
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(authAdapterMock.signInWithTwitter).mockRejectedValue(new Error('popup closed'));

    const result = await service.login('twitter');

    expect(result).toBe(false);
    expect(consoleSpy).toHaveBeenCalled();
    expect(service.isLoggedIn()).toBe(false);
  });

  it('logs out and clears user signal', async () => {
    const service = TestBed.inject(AuthService);
    authCallback?.(fakeUser);
    vi.mocked(authAdapterMock.signOut).mockResolvedValue(undefined);

    await service.logout();

    expect(authAdapterMock.signOut).toHaveBeenCalledTimes(1);
    expect(service.user()).toBeNull();
    expect(service.isLoggedIn()).toBe(false);
  });

  it('treats only the owner UID as the owner', async () => {
    const service = TestBed.inject(AuthService);

    const strangerReady = service.waitForOwner();
    authCallback?.(fakeUser);
    expect(await strangerReady).toBe(false);
    expect(service.isLoggedIn()).toBe(true);
    expect(service.isOwner()).toBe(false);

    authCallback?.({ uid: OWNER_UID } as User);
    expect(service.isOwner()).toBe(true);
    expect(await service.waitForOwner()).toBe(true);
  });
});
