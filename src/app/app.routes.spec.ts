import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { routes } from './app.routes';
import { AuthService } from './services/auth.service';
import { BlogpostsService } from './services/blogposts.service';

describe('App Routes', () => {
  const authServiceMock = {
    waitForAuthState: vi.fn<() => Promise<boolean>>().mockResolvedValue(false),
  };
  const blogpostsServiceMock = {
    findAll: vi.fn().mockResolvedValue([]),
    find: vi.fn().mockResolvedValue(undefined),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    authServiceMock.waitForAuthState.mockResolvedValue(false);

    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        { provide: AuthService, useValue: authServiceMock },
        { provide: BlogpostsService, useValue: blogpostsServiceMock },
      ],
    });
  });

  it('redirects /home and unknown routes to /', async () => {
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/home');
    expect(router.url).toBe('/');

    await router.navigateByUrl('/some/unknown/path');
    expect(router.url).toBe('/');
  });

  it('activates lazy-loaded /features and /blogpost/:id routes', async () => {
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/features');
    expect(router.url).toBe('/features');

    await router.navigateByUrl('/blogpost/1');
    expect(router.url).toBe('/blogpost/1');
  });

  it('guards /admin based on authentication state', async () => {
    const router = TestBed.inject(Router);

    authServiceMock.waitForAuthState.mockResolvedValue(false);
    await router.navigateByUrl('/admin');
    expect(router.url).toBe('/');

    authServiceMock.waitForAuthState.mockResolvedValue(true);
    await router.navigateByUrl('/admin');
    expect(router.url).toBe('/admin');
  });
});
