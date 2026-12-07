import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { App } from './app';
import { AuthService } from './services/auth.service';

describe('App', () => {
  const isLoggedIn = signal(false);
  const isOwner = signal(false);
  const authServiceMock = {
    isLoggedIn: isLoggedIn.asReadonly(),
    isOwner: isOwner.asReadonly(),
    login: vi.fn().mockResolvedValue(true),
    logout: vi.fn().mockResolvedValue(undefined),
  };

  beforeEach(async () => {
    isLoggedIn.set(false);
    isOwner.set(false);
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([{ path: 'admin', component: App }]),
        { provide: AuthService, useValue: authServiceMock },
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render the brand and toggle auth nav items', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.navbar-brand')?.textContent).toContain('JDanielCook');
    expect(compiled.textContent).toContain('Login with Twitter');
    expect(compiled.textContent).not.toContain('Admin');

    isLoggedIn.set(true);
    await fixture.whenStable();

    expect(compiled.textContent).toContain('Logout');
    expect(compiled.textContent).not.toContain('Admin');

    isOwner.set(true);
    await fixture.whenStable();

    expect(compiled.textContent).toContain('Admin');
  });

  it('should toggle and close the mobile navigation menu', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    const navCollapse = compiled.querySelector('#navbar');
    const toggler = compiled.querySelector<HTMLButtonElement>('.navbar-toggler');

    expect(navCollapse?.classList.contains('show')).toBe(false);
    toggler?.click();
    await fixture.whenStable();
    expect(navCollapse?.classList.contains('show')).toBe(true);

    fixture.componentInstance.closeMenu();
    await fixture.whenStable();
    expect(navCollapse?.classList.contains('show')).toBe(false);
  });

  it('should call authService.login and close menu on login()', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.menuOpen.set(true);

    await app.login();

    expect(app.menuOpen()).toBe(false);
    expect(authServiceMock.login).toHaveBeenCalledWith('twitter');
  });

  it('should log out and redirect to / when currently on /admin', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/admin');
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    await app.logout();

    expect(authServiceMock.logout).toHaveBeenCalledTimes(1);
    expect(navigateSpy).toHaveBeenCalledWith(['/']);
  });

  it('should log out without redirecting when not on /admin', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    await app.logout();

    expect(authServiceMock.logout).toHaveBeenCalledTimes(1);
    expect(navigateSpy).not.toHaveBeenCalled();
  });
});
