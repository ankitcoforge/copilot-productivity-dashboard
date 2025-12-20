import { Component, Input, OnChanges, SimpleChanges, ViewChild, ElementRef, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Chart, registerables } from 'chart.js';
import { CopilotUsage } from '../../core/models/copilot.model';

Chart.register(...registerables);

@Component({
  selector: 'app-usage-chart',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="chart-container">
      <canvas #chartCanvas></canvas>
    </div>
  `,
  styles: [`
    .chart-container {
      position: relative;
      height: 400px;
      width: 100%;
    }
  `]
})
export class UsageChartComponent implements OnChanges {
  @Input() usageData: CopilotUsage[] = [];
  @ViewChild('chartCanvas', { static: true }) chartCanvas!: ElementRef<HTMLCanvasElement>;
  
  private chart: Chart | null = null;

  ngOnChanges(changes: SimpleChanges) {
    if (changes['usageData'] && this.usageData.length > 0) {
      this.createChart();
    }
  }

  private createChart() {
    if (this.chart) {
      this.chart.destroy();
    }

    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    const labels = this.usageData.map(d => {
      const date = new Date(d.day);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    });

    const acceptanceRates = this.usageData.map(d => 
      d.total_suggestions_count > 0 
        ? (d.total_acceptances_count / d.total_suggestions_count) * 100 
        : 0
    );

    const activeUsers = this.usageData.map(d => d.total_active_users);

    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Acceptance Rate (%)',
            data: acceptanceRates,
            borderColor: '#667eea',
            backgroundColor: 'rgba(102, 126, 234, 0.1)',
            borderWidth: 2,
            fill: true,
            tension: 0.4,
            yAxisID: 'y'
          },
          {
            label: 'Active Users',
            data: activeUsers,
            borderColor: '#1a7f37',
            backgroundColor: 'rgba(26, 127, 55, 0.1)',
            borderWidth: 2,
            fill: true,
            tension: 0.4,
            yAxisID: 'y1'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          legend: {
            display: true,
            position: 'top',
          },
          tooltip: {
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            padding: 12,
            titleFont: { size: 14, weight: 'bold' },
            bodyFont: { size: 13 },
            borderColor: '#667eea',
            borderWidth: 1
          }
        },
        scales: {
          y: {
            type: 'linear',
            display: true,
            position: 'left',
            title: {
              display: true,
              text: 'Acceptance Rate (%)'
            },
            min: 0,
            max: 100,
            grid: {
              color: 'rgba(0, 0, 0, 0.05)'
            }
          },
          y1: {
            type: 'linear',
            display: true,
            position: 'right',
            title: {
              display: true,
              text: 'Active Users'
            },
            grid: {
              drawOnChartArea: false,
            },
          },
          x: {
            grid: {
              display: false
            }
          }
        }
      }
    });
  }

  ngOnDestroy() {
    if (this.chart) {
      this.chart.destroy();
    }
  }
}
