import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { App } from './app';
import { AuthService } from './services/auth.service';

describe('App', () => {
  const isLoggedIn = signal(false);
  const authServiceMock = {
    isLoggedIn: isLoggedIn.asReadonly(),
    login: vi.fn().mockResolvedValue(true),
    logout: vi.fn().mockResolvedValue(undefined),
  };

  beforeEach(async () => {
    isLoggedIn.set(false);
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), { provide: AuthService, useValue: authServiceMock }],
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

    expect(compiled.textContent).toContain('Admin');
    expect(compiled.textContent).toContain('Logout');
  });

  it('should toggle the mobile navigation menu', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    const navCollapse = compiled.querySelector('#navbar');
    const toggler = compiled.querySelector<HTMLButtonElement>('.navbar-toggler');

    expect(navCollapse?.classList.contains('show')).toBe(false);
    toggler?.click();
    await fixture.whenStable();
    expect(navCollapse?.classList.contains('show')).toBe(true);
  });
});
