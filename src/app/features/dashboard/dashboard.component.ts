import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { GithubApiService } from '../../core/services/github-api.service';
import { CopilotUsage } from '../../core/models/copilot.model';
import { UsageChartComponent } from '../../shared/components/usage-chart.component';
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, UsageChartComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  private authService = inject(AuthService);
  private githubApi = inject(GithubApiService);
  private router = inject(Router);
  
  // Get user and selected org from auth service
  get user() { return this.authService.user; }
  get selectedOrg() { return this.authService.selectedOrg; }
  
  loading = signal(true);
  error = signal<string | null>(null);
  usageData = signal<CopilotUsage[]>([]);
  
  // Computed metrics
  totalSuggestions = signal(0);
  totalAcceptances = signal(0);
  acceptanceRate = signal(0);
  totalActiveUsers = signal(0);
  linesAccepted = signal(0);

  // Date range
  dateRange = signal('30'); // Default to last 30 days

  ngOnInit() {
    if (!this.authService.isAuthenticated || !this.selectedOrg) {
      this.router.navigate(['/login']);
      return;
    }

    this.loadCopilotMetrics();
  }

  async loadCopilotMetrics() {
    const org = this.selectedOrg;
    if (!org) return;

    this.loading.set(true);
    this.error.set(null);

    try {
      // Calculate date range
      const until = new Date().toISOString().split('T')[0];
      const since = new Date(Date.now() - parseInt(this.dateRange()) * 24 * 60 * 60 * 1000)
        .toISOString()
        .split('T')[0];

      const data = await this.githubApi.getCopilotUsage(org.login, since, until).toPromise();
      
      if (data) {
        this.usageData.set(data);
        this.calculateMetrics(data);
      }
    } catch (err: any) {
      this.error.set(err.message || 'Failed to load Copilot metrics');
    } finally {
      this.loading.set(false);
    }
  }

  calculateMetrics(data: CopilotUsage[]) {
    const totals = data.reduce(
      (acc, day) => ({
        suggestions: acc.suggestions + day.total_suggestions_count,
        acceptances: acc.acceptances + day.total_acceptances_count,
        lines: acc.lines + day.total_lines_accepted,
        users: Math.max(acc.users, day.total_active_users)
      }),
      { suggestions: 0, acceptances: 0, lines: 0, users: 0 }
    );

    this.totalSuggestions.set(totals.suggestions);
    this.totalAcceptances.set(totals.acceptances);
    this.linesAccepted.set(totals.lines);
    this.totalActiveUsers.set(totals.users);
    
    const rate = totals.suggestions > 0 
      ? (totals.acceptances / totals.suggestions) * 100 
      : 0;
    this.acceptanceRate.set(Math.round(rate * 10) / 10);
  }

  onDateRangeChange(days: string) {
    this.dateRange.set(days);
    this.loadCopilotMetrics();
  }

  goToMetrics() {
    this.router.navigate(['/metrics']);
  }

  goToTestMetrics() {
    this.router.navigate(['/test-metrics']);
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
