export interface TestMetrics {
  testCoverage: TestCoverageMetrics;
  testQuality: TestQualityMetrics;
  copilotTestContribution: CopilotTestContribution;
  testTrends: TestTrendMetrics[];
}

export interface TestCoverageMetrics {
  totalTests: number;
  testsAdded: number;
  testsModified: number;
  testsDeleted: number;
  testFiles: number;
  coveragePercentage: number;
  coverageChange: number; // percentage change
}

export interface TestQualityMetrics {
  passRate: number;
  averageTestDuration: number;
  flakyTests: number;
  testComplexity: number; // average lines per test
  assertionsPerTest: number;
}

export interface CopilotTestContribution {
  testsGeneratedByCopilot: number;
  testLinesAccepted: number;
  contributionPercentage: number;
  mostCommonPatterns: TestPattern[];
}

export interface TestPattern {
  language: string;
  pattern: string;
  count: number;
  examples: string[];
}

export interface TestTrendMetrics {
  date: string;
  totalTests: number;
  testsPassed: number;
  testsFailed: number;
  copilotGeneratedTests: number;
  coveragePercentage: number;
}

export interface TestFileAnalysis {
  filePath: string;
  language: string;
  testCount: number;
  copilotGenerated: boolean;
  linesOfCode: number;
  addedDate: string;
  lastModified: string;
}

export interface LanguageTestStats {
  language: string;
  totalTests: number;
  copilotTests: number;
  files: number;
  patterns: {
    framework: string;
    count: number;
  }[];
}

export interface QualityCorrelation {
  period: string;
  copilotUsagePercentage: number;
  testCoverage: number;
  bugCount: number;
  codeQualityScore: number;
}

export interface TestExportData {
  generatedAt: string;
  organization: string;
  dateRange: {
    start: string;
    end: string;
  };
  metrics: TestMetrics;
  languageStats: LanguageTestStats[];
  qualityCorrelation: QualityCorrelation[];
}
