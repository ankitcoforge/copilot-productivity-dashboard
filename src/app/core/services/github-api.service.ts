import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';
import { GitHubUser, GitHubOrganization } from '../models/auth.model';
import { CopilotUsage, CopilotBilling, CopilotSeat } from '../models/copilot.model';

@Injectable({
  providedIn: 'root'
})
export class GithubApiService {
  private readonly baseUrl = environment.githubApiUrl;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  /**
   * Get HTTP headers with authentication
   */
  private getHeaders(): HttpHeaders {
    const token = this.authService.token;
    return new HttpHeaders({
      'Accept': 'application/vnd.github+json',
      'Authorization': token ? `Bearer ${token}` : '',
      'X-GitHub-Api-Version': '2022-11-28'
    });
  }

  /**
   * Handle HTTP errors
   */
  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'An error occurred';
    
    if (error.status === 401) {
      errorMessage = 'Invalid or expired token. Please login again.';
      this.authService.logout();
    } else if (error.status === 403) {
      errorMessage = 'Rate limit exceeded or insufficient permissions.';
    } else if (error.status === 404) {
      errorMessage = 'Resource not found.';
    } else if (error.error instanceof ErrorEvent) {
      errorMessage = `Error: ${error.error.message}`;
    } else {
      errorMessage = `Server error: ${error.status} - ${error.message}`;
    }

    return throwError(() => new Error(errorMessage));
  }

  /**
   * Verify authentication and get user info
   */
  getAuthenticatedUser(): Observable<GitHubUser> {
    return this.http.get<GitHubUser>(`${this.baseUrl}/user`, {
      headers: this.getHeaders()
    }).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  /**
   * Get user's organizations
   */
  getUserOrganizations(): Observable<GitHubOrganization[]> {
    return this.http.get<GitHubOrganization[]>(`${this.baseUrl}/user/orgs`, {
      headers: this.getHeaders()
    }).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  /**
   * Verify Copilot access for organization
   */
  verifyCopilotAccess(org: string): Observable<CopilotBilling> {
    return this.http.get<CopilotBilling>(`${this.baseUrl}/orgs/${org}/copilot/billing`, {
      headers: this.getHeaders()
    }).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  /**
   * Get Copilot usage metrics for organization
   */
  getCopilotUsage(org: string, since?: string, until?: string): Observable<CopilotUsage[]> {
    let url = `${this.baseUrl}/orgs/${org}/copilot/usage`;
    const params: string[] = [];
    
    if (since) params.push(`since=${since}`);
    if (until) params.push(`until=${until}`);
    
    if (params.length > 0) {
      url += `?${params.join('&')}`;
    }

    return this.http.get<CopilotUsage[]>(url, {
      headers: this.getHeaders()
    }).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  /**
   * Get Copilot seat information
   */
  getCopilotSeats(org: string, page: number = 1, perPage: number = 50): Observable<{ seats: CopilotSeat[], total_seats: number }> {
    const url = `${this.baseUrl}/orgs/${org}/copilot/billing/seats?page=${page}&per_page=${perPage}`;
    
    return this.http.get<{ seats: CopilotSeat[], total_seats: number }>(url, {
      headers: this.getHeaders()
    }).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  /**
   * Get repository statistics
   */
  getRepoStats(owner: string, repo: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/repos/${owner}/${repo}/stats/contributors`, {
      headers: this.getHeaders()
    }).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  /**
   * Get pull requests for repository
   */
  getPullRequests(owner: string, repo: string, state: 'open' | 'closed' | 'all' = 'all'): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/repos/${owner}/${repo}/pulls?state=${state}`, {
      headers: this.getHeaders()
    }).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  /**
   * Validate token scopes from response headers
   */
  validateToken(): Observable<{ valid: boolean, scopes: string[] }> {
    return this.http.get(`${this.baseUrl}/user`, {
      headers: this.getHeaders(),
      observe: 'response'
    }).pipe(
      map(response => {
        const scopesHeader = response.headers.get('X-OAuth-Scopes');
        const scopes = scopesHeader ? scopesHeader.split(',').map(s => s.trim()) : [];
        return {
          valid: true,
          scopes
        };
      }),
      catchError(error => {
        return throwError(() => ({
          valid: false,
          scopes: []
        }));
      })
    );
  }
}
