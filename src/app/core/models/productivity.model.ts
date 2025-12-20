export interface ProductivityMetrics {
  codeVelocity: CodeVelocityMetrics;
  prMetrics: PullRequestMetrics;
  codeOutput: CodeOutputMetrics;
  timeMetrics: TimeMetrics;
}

export interface CodeVelocityMetrics {
  totalCommits: number;
  commitsWithCopilot: number;
  averageCommitsPerDay: number;
  averageLinesPerCommit: number;
  percentageIncrease: number;
}

export interface PullRequestMetrics {
  totalPRs: number;
  averageCycleTime: number; // in hours
  averageReviewTime: number; // in hours
  mergeRate: number; // percentage
  averageLinesChanged: number;
  cycleTimeReduction: number; // percentage improvement
}

export interface CodeOutputMetrics {
  totalLinesAdded: number;
  totalLinesDeleted: number;
  netLinesChanged: number;
  filesModified: number;
  copilotContribution: number; // percentage
}

export interface TimeMetrics {
  totalTimeSaved: number; // in hours
  averageTimeSavedPerDay: number; // in hours
  estimatedProductivityGain: number; // percentage
}

export interface ComparisonPeriod {
  label: string;
  startDate: string;
  endDate: string;
  metrics: ProductivityMetrics;
}

export interface ROIMetrics {
  copilotCost: number;
  timeSavedValue: number; // developer hourly rate * time saved
  roi: number; // percentage
  breakEvenDays: number;
  netBenefit: number;
}

export interface ExportData {
  generatedAt: string;
  organization: string;
  dateRange: {
    start: string;
    end: string;
  };
  metrics: ProductivityMetrics;
  roi: ROIMetrics;
  comparison?: {
    baseline: ComparisonPeriod;
    current: ComparisonPeriod;
  };
}
