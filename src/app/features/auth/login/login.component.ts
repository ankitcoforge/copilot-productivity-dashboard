import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { GithubApiService } from '../../../core/services/github-api.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  token = signal('');
  loading = signal(false);
  error = signal<string | null>(null);
  organizations = signal<any[]>([]);
  showOrgSelection = signal(false);

  constructor(
    private authService: AuthService,
    private githubApi: GithubApiService,
    private router: Router
  ) {}

  async onLogin() {
    const tokenValue = this.token();
    
    if (!tokenValue || tokenValue.trim() === '') {
      this.error.set('Please enter a valid GitHub Personal Access Token');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    try {
      // Set token
      this.authService.setToken(tokenValue);

      // Validate token and get scopes
      const validation = await this.githubApi.validateToken().toPromise();
      
      if (!validation?.valid) {
        throw new Error('Invalid token');
      }

      // Check for required scopes
      const scopeValidation = this.authService.validateTokenScopes(validation.scopes);
      
      if (!scopeValidation.hasRequiredScopes) {
        const missing = scopeValidation.missingScopes?.join(', ');
        throw new Error(`Missing required scopes: ${missing}`);
      }

      // Get user info
      const user = await this.githubApi.getAuthenticatedUser().toPromise();
      if (user) {
        this.authService.setUser(user);
      }

      // Get organizations
      const orgs = await this.githubApi.getUserOrganizations().toPromise();
      
      if (!orgs || orgs.length === 0) {
        throw new Error('No organizations found. You need to be part of an organization with GitHub Copilot.');
      }

      this.authService.setOrganizations(orgs);
      this.organizations.set(orgs);

      // If only one org, select it automatically
      if (orgs.length === 1) {
        this.authService.selectOrganization(orgs[0]);
        this.router.navigate(['/dashboard']);
      } else {
        this.showOrgSelection.set(true);
      }

    } catch (err: any) {
      this.error.set(err.message || 'Authentication failed. Please check your token and try again.');
      this.authService.logout();
    } finally {
      this.loading.set(false);
    }
  }

  selectOrganization(org: any) {
    this.authService.selectOrganization(org);
    this.router.navigate(['/dashboard']);
  }
}
