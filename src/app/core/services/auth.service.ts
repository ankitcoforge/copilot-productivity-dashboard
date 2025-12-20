import { Injectable, signal, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { AuthState, GitHubUser, GitHubOrganization, TokenValidation } from '../models/auth.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly TOKEN_KEY = 'github_token';
  private readonly SELECTED_ORG_KEY = 'selected_org';
  private platformId = inject(PLATFORM_ID);
  private isBrowser = isPlatformBrowser(this.platformId);
  
  // Reactive state using signals
  private authState = signal<AuthState>({
    isAuthenticated: false,
    token: null,
    user: null,
    organizations: [],
    selectedOrg: null
  });

  constructor() {
    this.loadAuthState();
  }

  // Public getters
  get isAuthenticated() {
    return this.authState().isAuthenticated;
  }

  get token() {
    return this.authState().token;
  }

  get user() {
    return this.authState().user;
  }

  get organizations() {
    return this.authState().organizations;
  }

  get selectedOrg() {
    return this.authState().selectedOrg;
  }

  /**
   * Set the GitHub Personal Access Token
   */
  setToken(token: string): void {
    if (this.isBrowser) {
      sessionStorage.setItem(this.TOKEN_KEY, token);
    }
    this.authState.update(state => ({
      ...state,
      token,
      isAuthenticated: true
    }));
  }

  /**
   * Validate token has required scopes
   */
  validateTokenScopes(scopes: string[]): TokenValidation {
    const requiredScopes = environment.requiredScopes;
    const hasRequiredScopes = requiredScopes.every(scope => scopes.includes(scope));
    
    const validation: TokenValidation = {
      valid: hasRequiredScopes,
      scopes,
      hasRequiredScopes
    };

    if (!hasRequiredScopes) {
      validation.missingScopes = requiredScopes.filter(scope => !scopes.includes(scope));
    }

    return validation;
  }

  /**
   * Set authenticated user
   */
  setUser(user: GitHubUser): void {
    this.authState.update(state => ({
      ...state,
      user
    }));
  }

  /**
   * Set organizations list
   */
  setOrganizations(organizations: GitHubOrganization[]): void {
    this.authState.update(state => ({
      ...state,
      organizations
    }));
  }

  /**
   * Select an organization
   */
  selectOrganization(org: GitHubOrganization): void {
    if (this.isBrowser) {
      sessionStorage.setItem(this.SELECTED_ORG_KEY, JSON.stringify(org));
    }
    this.authState.update(state => ({
      ...state,
      selectedOrg: org
    }));
  }

  /**
   * Logout and clear all data
   */
  logout(): void {
    if (this.isBrowser) {
      sessionStorage.removeItem(this.TOKEN_KEY);
      sessionStorage.removeItem(this.SELECTED_ORG_KEY);
    }
    this.authState.set({
      isAuthenticated: false,
      token: null,
      user: null,
      organizations: [],
      selectedOrg: null
    });
  }

  /**
   * Load auth state from session storage
   */
  private loadAuthState(): void {
    if (!this.isBrowser) {
      return;
    }
    
    const token = sessionStorage.getItem(this.TOKEN_KEY);
    const selectedOrgJson = sessionStorage.getItem(this.SELECTED_ORG_KEY);
    
    if (token) {
      this.authState.update(state => ({
        ...state,
        token,
        isAuthenticated: true,
        selectedOrg: selectedOrgJson ? JSON.parse(selectedOrgJson) : null
      }));
    }
  }

  /**
   * Get authorization header
   */
  getAuthHeader(): { Authorization: string } | {} {
    const token = this.token;
    return token ? { Authorization: `Bearer ${token}` } : {};
  }
}
