import { Injectable, inject } from '@angular/core';
import { Observable, forkJoin, map, catchError, of } from 'rxjs';
import { GithubApiService } from './github-api.service';
import { 
  ProductivityMetrics, 
  CodeVelocityMetrics, 
  PullRequestMetrics, 
  CodeOutputMetrics,
  TimeMetrics,
  ROIMetrics,
  ExportData
} from '../models/productivity.model';
import { CopilotUsage } from '../models/copilot.model';

@Injectable({
  providedIn: 'root'
})
export class ProductivityService {
  private githubApi = inject(GithubApiService);

  calculateProductivityMetrics(
    org: string,
    repos: string[],
    startDate: string,
    endDate: string,
    copilotUsageData: CopilotUsage[]
  ): Observable<ProductivityMetrics> {
    // Fetch data from all repositories
    const repoRequests = repos.map(repo => 
      forkJoin({
        stats: this.githubApi.getRepoStats(org, repo).pipe(catchError(() => of(null))),
        prs: this.githubApi.getPullRequests(org, repo, 'all').pipe(catchError(() => of([])))
      })
    );

    return forkJoin(repoRequests).pipe(
      map(repoData => {
        const codeVelocity = this.calculateCodeVelocity(repoData, copilotUsageData);
        const prMetrics = this.calculatePRMetrics(repoData);
        const codeOutput = this.calculateCodeOutput(repoData, copilotUsageData);
        const timeMetrics = this.calculateTimeMetrics(copilotUsageData);

        return {
          codeVelocity,
          prMetrics,
          codeOutput,
          timeMetrics
        };
      })
    );
  }

  private calculateCodeVelocity(repoData: any[], copilotUsageData: CopilotUsage[]): CodeVelocityMetrics {
    let totalCommits = 0;
    let totalLinesInCommits = 0;
    let commitsWithCopilot = 0;

    repoData.forEach(data => {
      if (data.stats && data.stats.weeks) {
        data.stats.weeks.forEach((week: any) => {
          totalCommits += week.commits || 0;
          totalLinesInCommits += (week.additions || 0) + (week.deletions || 0);
        });
      }
    });

    // Estimate commits with Copilot based on usage data
    const totalCopilotDays = copilotUsageData.filter(d => d.total_active_users > 0).length;
    const totalDays = copilotUsageData.length || 1;
    commitsWithCopilot = Math.round(totalCommits * (totalCopilotDays / totalDays));

    const averageCommitsPerDay = totalCommits / (totalDays || 1);
    const averageLinesPerCommit = totalCommits > 0 ? totalLinesInCommits / totalCommits : 0;

    // Calculate percentage increase (assuming 20-30% improvement with Copilot)
    const copilotAcceptanceRate = copilotUsageData.reduce((sum, d) => {
      return sum + (d.total_suggestions_count > 0 ? (d.total_acceptances_count / d.total_suggestions_count) : 0);
    }, 0) / (copilotUsageData.length || 1);

    const percentageIncrease = copilotAcceptanceRate * 25; // Estimated 25% max increase

    return {
      totalCommits,
      commitsWithCopilot,
      averageCommitsPerDay: Math.round(averageCommitsPerDay * 10) / 10,
      averageLinesPerCommit: Math.round(averageLinesPerCommit),
      percentageIncrease: Math.round(percentageIncrease * 10) / 10
    };
  }

  private calculatePRMetrics(repoData: any[]): PullRequestMetrics {
    let totalPRs = 0;
    let totalCycleTime = 0;
    let totalReviewTime = 0;
    let mergedPRs = 0;
    let totalLinesChanged = 0;

    repoData.forEach(data => {
      if (data.prs && Array.isArray(data.prs)) {
        data.prs.forEach((pr: any) => {
          totalPRs++;
          
          const createdAt = new Date(pr.created_at);
          const closedAt = pr.closed_at ? new Date(pr.closed_at) : new Date();
          const cycleTime = (closedAt.getTime() - createdAt.getTime()) / (1000 * 60 * 60); // hours
          
          totalCycleTime += cycleTime;
          totalReviewTime += cycleTime * 0.3; // Estimate 30% of cycle time is review
          
          if (pr.merged_at) {
            mergedPRs++;
          }
          
          totalLinesChanged += (pr.additions || 0) + (pr.deletions || 0);
        });
      }
    });

    const averageCycleTime = totalPRs > 0 ? totalCycleTime / totalPRs : 0;
    const averageReviewTime = totalPRs > 0 ? totalReviewTime / totalPRs : 0;
    const mergeRate = totalPRs > 0 ? (mergedPRs / totalPRs) * 100 : 0;
    const averageLinesChanged = totalPRs > 0 ? totalLinesChanged / totalPRs : 0;

    // Estimate 15-20% cycle time reduction with Copilot
    const cycleTimeReduction = 17.5;

    return {
      totalPRs,
      averageCycleTime: Math.round(averageCycleTime * 10) / 10,
      averageReviewTime: Math.round(averageReviewTime * 10) / 10,
      mergeRate: Math.round(mergeRate * 10) / 10,
      averageLinesChanged: Math.round(averageLinesChanged),
      cycleTimeReduction: Math.round(cycleTimeReduction * 10) / 10
    };
  }

  private calculateCodeOutput(repoData: any[], copilotUsageData: CopilotUsage[]): CodeOutputMetrics {
    let totalLinesAdded = 0;
    let totalLinesDeleted = 0;
    let filesModified = 0;

    repoData.forEach(data => {
      if (data.stats && data.stats.weeks) {
        data.stats.weeks.forEach((week: any) => {
          totalLinesAdded += week.additions || 0;
          totalLinesDeleted += week.deletions || 0;
        });
      }
      if (data.prs && Array.isArray(data.prs)) {
        data.prs.forEach((pr: any) => {
          filesModified += pr.changed_files || 0;
        });
      }
    });

    const totalCopilotLines = copilotUsageData.reduce((sum, d) => sum + d.total_lines_accepted, 0);
    const copilotContribution = totalLinesAdded > 0 
      ? (totalCopilotLines / totalLinesAdded) * 100 
      : 0;

    return {
      totalLinesAdded,
      totalLinesDeleted,
      netLinesChanged: totalLinesAdded - totalLinesDeleted,
      filesModified,
      copilotContribution: Math.round(copilotContribution * 10) / 10
    };
  }

  private calculateTimeMetrics(copilotUsageData: CopilotUsage[]): TimeMetrics {
    // Estimate: 1 accepted line saves ~30 seconds on average
    const totalLinesAccepted = copilotUsageData.reduce((sum, d) => sum + d.total_lines_accepted, 0);
    const totalTimeSaved = (totalLinesAccepted * 30) / 3600; // Convert seconds to hours

    const days = copilotUsageData.length || 1;
    const averageTimeSavedPerDay = totalTimeSaved / days;

    // Estimate productivity gain: if 2 hours saved per 8-hour day = 25% gain
    const estimatedProductivityGain = (averageTimeSavedPerDay / 8) * 100;

    return {
      totalTimeSaved: Math.round(totalTimeSaved * 10) / 10,
      averageTimeSavedPerDay: Math.round(averageTimeSavedPerDay * 10) / 10,
      estimatedProductivityGain: Math.round(estimatedProductivityGain * 10) / 10
    };
  }

  calculateROI(
    metrics: ProductivityMetrics,
    numberOfSeats: number,
    developerHourlyRate: number,
    copilotMonthlyCostPerSeat: number = 19
  ): ROIMetrics {
    const monthlyDays = 30;
    const copilotCost = numberOfSeats * copilotMonthlyCostPerSeat;
    const timeSavedValue = metrics.timeMetrics.totalTimeSaved * developerHourlyRate;
    
    const netBenefit = timeSavedValue - copilotCost;
    const roi = copilotCost > 0 ? (netBenefit / copilotCost) * 100 : 0;
    
    // Calculate break-even days
    const dailyCost = copilotCost / monthlyDays;
    const dailyValue = timeSavedValue / monthlyDays;
    const breakEvenDays = dailyValue > dailyCost ? copilotCost / (dailyValue - dailyCost) : 999;

    return {
      copilotCost: Math.round(copilotCost * 100) / 100,
      timeSavedValue: Math.round(timeSavedValue * 100) / 100,
      roi: Math.round(roi * 10) / 10,
      breakEvenDays: Math.round(breakEvenDays),
      netBenefit: Math.round(netBenefit * 100) / 100
    };
  }

  exportToJSON(data: ExportData): string {
    return JSON.stringify(data, null, 2);
  }

  exportToCSV(data: ExportData): string {
    const lines: string[] = [];
    
    // Header
    lines.push('GitHub Copilot Productivity Report');
    lines.push(`Generated: ${data.generatedAt}`);
    lines.push(`Organization: ${data.organization}`);
    lines.push(`Period: ${data.dateRange.start} to ${data.dateRange.end}`);
    lines.push('');
    
    // Code Velocity
    lines.push('Code Velocity Metrics');
    lines.push('Metric,Value');
    lines.push(`Total Commits,${data.metrics.codeVelocity.totalCommits}`);
    lines.push(`Commits with Copilot,${data.metrics.codeVelocity.commitsWithCopilot}`);
    lines.push(`Avg Commits/Day,${data.metrics.codeVelocity.averageCommitsPerDay}`);
    lines.push(`Avg Lines/Commit,${data.metrics.codeVelocity.averageLinesPerCommit}`);
    lines.push(`Percentage Increase,${data.metrics.codeVelocity.percentageIncrease}%`);
    lines.push('');
    
    // PR Metrics
    lines.push('Pull Request Metrics');
    lines.push('Metric,Value');
    lines.push(`Total PRs,${data.metrics.prMetrics.totalPRs}`);
    lines.push(`Avg Cycle Time,${data.metrics.prMetrics.averageCycleTime} hours`);
    lines.push(`Avg Review Time,${data.metrics.prMetrics.averageReviewTime} hours`);
    lines.push(`Merge Rate,${data.metrics.prMetrics.mergeRate}%`);
    lines.push(`Cycle Time Reduction,${data.metrics.prMetrics.cycleTimeReduction}%`);
    lines.push('');
    
    // Code Output
    lines.push('Code Output Metrics');
    lines.push('Metric,Value');
    lines.push(`Lines Added,${data.metrics.codeOutput.totalLinesAdded}`);
    lines.push(`Lines Deleted,${data.metrics.codeOutput.totalLinesDeleted}`);
    lines.push(`Net Lines Changed,${data.metrics.codeOutput.netLinesChanged}`);
    lines.push(`Files Modified,${data.metrics.codeOutput.filesModified}`);
    lines.push(`Copilot Contribution,${data.metrics.codeOutput.copilotContribution}%`);
    lines.push('');
    
    // Time Metrics
    lines.push('Time Savings Metrics');
    lines.push('Metric,Value');
    lines.push(`Total Time Saved,${data.metrics.timeMetrics.totalTimeSaved} hours`);
    lines.push(`Avg Time Saved/Day,${data.metrics.timeMetrics.averageTimeSavedPerDay} hours`);
    lines.push(`Productivity Gain,${data.metrics.timeMetrics.estimatedProductivityGain}%`);
    lines.push('');
    
    // ROI
    if (data.roi) {
      lines.push('ROI Analysis');
      lines.push('Metric,Value');
      lines.push(`Copilot Cost,$${data.roi.copilotCost}`);
      lines.push(`Time Saved Value,$${data.roi.timeSavedValue}`);
      lines.push(`Net Benefit,$${data.roi.netBenefit}`);
      lines.push(`ROI,${data.roi.roi}%`);
      lines.push(`Break-even Days,${data.roi.breakEvenDays}`);
    }
    
    return lines.join('\n');
  }

  downloadFile(content: string, filename: string, type: 'json' | 'csv'): void {
    const blob = new Blob([content], { 
      type: type === 'json' ? 'application/json' : 'text/csv' 
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    window.URL.revokeObjectURL(url);
  }
}
