import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { GithubApiService } from '../../core/services/github-api.service';
import { TestMetricsService } from '../../core/services/test-metrics.service';
import { TestMetrics, TestExportData, LanguageTestStats } from '../../core/models/test-metrics.model';
import { CopilotUsage } from '../../core/models/copilot.model';

@Component({
  selector: 'app-test-metrics',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './test-metrics.component.html',
  styleUrl: './test-metrics.component.scss'
})
export class TestMetricsComponent implements OnInit {
  private authService = inject(AuthService);
  private githubApi = inject(GithubApiService);
  private testMetricsService = inject(TestMetricsService);
  private router = inject(Router);

  get user() { return this.authService.user; }
  get selectedOrg() { return this.authService.selectedOrg; }

  loading = signal(true);
  error = signal<string | null>(null);

  // Data
  metrics = signal<TestMetrics | null>(null);
  languageStats = signal<LanguageTestStats[]>([]);
  copilotUsageData = signal<CopilotUsage[]>([]);

  // Configuration
  dateRange = signal('30');
  repositories = signal<string[]>([]);

  ngOnInit() {
    if (!this.authService.isAuthenticated || !this.selectedOrg) {
      this.router.navigate(['/login']);
      return;
    }

    this.loadTestMetrics();
  }

  async loadTestMetrics() {
    const org = this.selectedOrg;
    if (!org) return;

    this.loading.set(true);
    this.error.set(null);

    try {
      const until = new Date().toISOString().split('T')[0];
      const since = new Date(Date.now() - parseInt(this.dateRange()) * 24 * 60 * 60 * 1000)
        .toISOString()
        .split('T')[0];

      // Get Copilot usage data
      const usageData = await this.githubApi.getCopilotUsage(org.login, since, until).toPromise();

      if (usageData) {
        this.copilotUsageData.set(usageData);

        const repos = this.repositories().length > 0 ? this.repositories() : [];

        // Analyze test metrics
        this.testMetricsService.analyzeTestMetrics(
          org.login,
          repos,
          since,
          until,
          usageData
        ).subscribe(testMetrics => {
          this.metrics.set(testMetrics);

          // Get language statistics
          const langStats = this.testMetricsService.analyzeLanguageStats([]);
          this.languageStats.set(langStats);

          this.loading.set(false);
        });
      }
    } catch (err: any) {
      this.error.set(err.message || 'Failed to load test metrics');
      this.loading.set(false);
    }
  }

  onDateRangeChange(days: string) {
    this.dateRange.set(days);
    this.loadTestMetrics();
  }

  exportJSON() {
    const org = this.selectedOrg;
    if (!org || !this.metrics()) return;

    const until = new Date().toISOString().split('T')[0];
    const since = new Date(Date.now() - parseInt(this.dateRange()) * 24 * 60 * 60 * 1000)
      .toISOString()
      .split('T')[0];

    const exportData: TestExportData = {
      generatedAt: new Date().toISOString(),
      organization: org.login,
      dateRange: { start: since, end: until },
      metrics: this.metrics()!,
      languageStats: this.languageStats(),
      qualityCorrelation: []
    };

    const content = this.testMetricsService.exportToJSON(exportData);
    const filename = `test-metrics-${org.login}-${since}-to-${until}.json`;
    this.testMetricsService.downloadFile(content, filename, 'json');
  }

  exportCSV() {
    const org = this.selectedOrg;
    if (!org || !this.metrics()) return;

    const until = new Date().toISOString().split('T')[0];
    const since = new Date(Date.now() - parseInt(this.dateRange()) * 24 * 60 * 60 * 1000)
      .toISOString()
      .split('T')[0];

    const exportData: TestExportData = {
      generatedAt: new Date().toISOString(),
      organization: org.login,
      dateRange: { start: since, end: until },
      metrics: this.metrics()!,
      languageStats: this.languageStats(),
      qualityCorrelation: []
    };

    const content = this.testMetricsService.exportToCSV(exportData);
    const filename = `test-metrics-${org.login}-${since}-to-${until}.csv`;
    this.testMetricsService.downloadFile(content, filename, 'csv');
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }

  getCopilotPercentage(copilotTests: number, totalTests: number): number {
    if (totalTests === 0) return 0;
    return Math.round((copilotTests / totalTests) * 100);
  }
}
