import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { GithubApiService } from '../../core/services/github-api.service';
import { ProductivityService } from '../../core/services/productivity.service';
import { ProductivityMetrics, ROIMetrics, ExportData } from '../../core/models/productivity.model';
import { CopilotUsage } from '../../core/models/copilot.model';

@Component({
  selector: 'app-productivity-metrics',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './productivity-metrics.component.html',
  styleUrl: './productivity-metrics.component.scss'
})
export class ProductivityMetricsComponent implements OnInit {
  private authService = inject(AuthService);
  private githubApi = inject(GithubApiService);
  private productivityService = inject(ProductivityService);
  private router = inject(Router);

  get user() { return this.authService.user; }
  get selectedOrg() { return this.authService.selectedOrg; }

  loading = signal(true);
  error = signal<string | null>(null);
  
  // Data
  metrics = signal<ProductivityMetrics | null>(null);
  roiMetrics = signal<ROIMetrics | null>(null);
  copilotUsageData = signal<CopilotUsage[]>([]);
  
  // Configuration
  dateRange = signal('30');
  numberOfSeats = signal(10);
  developerHourlyRate = signal(75);
  repositories = signal<string[]>([]);
  selectedRepos = signal<string[]>([]);

  // Comparison mode
  showComparison = signal(false);
  baselineStartDate = signal('');
  baselineEndDate = signal('');
  baselineMetrics = signal<ProductivityMetrics | null>(null);

  ngOnInit() {
    if (!this.authService.isAuthenticated || !this.selectedOrg) {
      this.router.navigate(['/login']);
      return;
    }

    this.loadMetrics();
  }

  async loadMetrics() {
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

      // Get Copilot usage data
      const usageData = await this.githubApi.getCopilotUsage(org.login, since, until).toPromise();
      
      if (usageData) {
        this.copilotUsageData.set(usageData);
        
        // Get repository list (for now, using empty array - would need separate API call)
        const repos = this.selectedRepos().length > 0 ? this.selectedRepos() : [];
        
        // Calculate productivity metrics
        this.productivityService.calculateProductivityMetrics(
          org.login,
          repos,
          since,
          until,
          usageData
        ).subscribe(productivityMetrics => {
          this.metrics.set(productivityMetrics);
          
          // Calculate ROI
          const roi = this.productivityService.calculateROI(
            productivityMetrics,
            this.numberOfSeats(),
            this.developerHourlyRate()
          );
          this.roiMetrics.set(roi);
          
          this.loading.set(false);
        });
      }
    } catch (err: any) {
      this.error.set(err.message || 'Failed to load productivity metrics');
      this.loading.set(false);
    }
  }

  onDateRangeChange(days: string) {
    this.dateRange.set(days);
    this.loadMetrics();
  }

  recalculateROI() {
    const currentMetrics = this.metrics();
    if (currentMetrics) {
      const roi = this.productivityService.calculateROI(
        currentMetrics,
        this.numberOfSeats(),
        this.developerHourlyRate()
      );
      this.roiMetrics.set(roi);
    }
  }

  exportJSON() {
    const org = this.selectedOrg;
    if (!org || !this.metrics() || !this.roiMetrics()) return;

    const until = new Date().toISOString().split('T')[0];
    const since = new Date(Date.now() - parseInt(this.dateRange()) * 24 * 60 * 60 * 1000)
      .toISOString()
      .split('T')[0];

    const exportData: ExportData = {
      generatedAt: new Date().toISOString(),
      organization: org.login,
      dateRange: { start: since, end: until },
      metrics: this.metrics()!,
      roi: this.roiMetrics()!
    };

    const content = this.productivityService.exportToJSON(exportData);
    const filename = `copilot-metrics-${org.login}-${since}-to-${until}.json`;
    this.productivityService.downloadFile(content, filename, 'json');
  }

  exportCSV() {
    const org = this.selectedOrg;
    if (!org || !this.metrics() || !this.roiMetrics()) return;

    const until = new Date().toISOString().split('T')[0];
    const since = new Date(Date.now() - parseInt(this.dateRange()) * 24 * 60 * 60 * 1000)
      .toISOString()
      .split('T')[0];

    const exportData: ExportData = {
      generatedAt: new Date().toISOString(),
      organization: org.login,
      dateRange: { start: since, end: until },
      metrics: this.metrics()!,
      roi: this.roiMetrics()!
    };

    const content = this.productivityService.exportToCSV(exportData);
    const filename = `copilot-metrics-${org.login}-${since}-to-${until}.csv`;
    this.productivityService.downloadFile(content, filename, 'csv');
  }

  goToTestMetrics() {
    this.router.navigate(['/test-metrics']);
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }
}
