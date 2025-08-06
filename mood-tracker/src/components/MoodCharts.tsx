import { useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import type { MoodEntry } from '../types/mood';
import { getChartData, getMoodDistributionData } from '../utils/moodUtils';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

interface MoodChartsProps {
  entries: MoodEntry[];
}

type Period = 'week' | 'month' | 'year';

export default function MoodCharts({ entries }: MoodChartsProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<Period>('month');

  if (entries.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-4xl mb-4">📊</div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">No Data Yet</h2>
        <p className="text-gray-600">Start logging your moods to see charts and insights!</p>
      </div>
    );
  }

  const chartData = getChartData(entries, selectedPeriod);
  const distributionData = getMoodDistributionData(entries);

  const lineChartData = {
    labels: chartData.labels,
    datasets: [
      {
        label: 'Mood Intensity',
        data: chartData.data,
        borderColor: '#3b82f6',
        backgroundColor: '#3b82f6',
        pointBackgroundColor: chartData.colors,
        pointBorderColor: chartData.colors,
        pointRadius: 6,
        pointHoverRadius: 8,
        fill: false,
        tension: 0.3,
      },
    ],
  };

  const barChartData = {
    labels: chartData.labels,
    datasets: [
      {
        label: 'Mood Intensity',
        data: chartData.data,
        backgroundColor: chartData.colors.map(color => `${color}80`),
        borderColor: chartData.colors,
        borderWidth: 2,
      },
    ],
  };

  const doughnutChartData = {
    labels: distributionData.labels,
    datasets: [
      {
        data: distributionData.data,
        backgroundColor: distributionData.colors.map(color => `${color}80`),
        borderColor: distributionData.colors,
        borderWidth: 2,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 5,
        ticks: {
          stepSize: 1,
        },
      },
    },
  };

  const doughnutOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'right' as const,
      },
      title: {
        display: false,
      },
    },
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-2xl font-bold text-gray-900">Mood Analytics</h2>
        
        {/* Period Selector */}
        <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
          {[
            { id: 'week' as Period, label: 'Week' },
            { id: 'month' as Period, label: 'Month' },
            { id: 'year' as Period, label: 'Year' },
          ].map(({ id, label }) => (
            <button
              key={id}
              onClick={() => setSelectedPeriod(id)}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                selectedPeriod === id
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Mood Intensity Line Chart */}
        <div className="mood-card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Mood Intensity Trend ({selectedPeriod})
          </h3>
          <div className="h-64">
            <Line data={lineChartData} options={chartOptions} />
          </div>
        </div>

        {/* Mood Intensity Bar Chart */}
        <div className="mood-card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Daily Mood Intensity ({selectedPeriod})
          </h3>
          <div className="h-64">
            <Bar data={barChartData} options={chartOptions} />
          </div>
        </div>
      </div>

      {/* Mood Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="mood-card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Mood Distribution (All Time)
          </h3>
          <div className="h-64">
            <Doughnut data={doughnutChartData} options={doughnutOptions} />
          </div>
        </div>

        {/* Insights */}
        <div className="mood-card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Insights</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Total Entries:</span>
              <span className="font-semibold">{entries.length}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Average Intensity:</span>
              <span className="font-semibold">
                {entries.length > 0 
                  ? (entries.reduce((sum, entry) => sum + entry.intensity, 0) / entries.length).toFixed(1)
                  : 'N/A'
                }/5
              </span>
            </div>

            {distributionData.labels.length > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Most Common Mood:</span>
                <span className="font-semibold">
                  {distributionData.labels[distributionData.data.indexOf(Math.max(...distributionData.data))]}
                </span>
              </div>
            )}

            <div className="pt-4 border-t">
              <p className="text-sm text-gray-600">
                {entries.length >= 7 
                  ? "You have enough data for meaningful insights! Keep tracking to identify patterns."
                  : `Log ${7 - entries.length} more entries to unlock detailed insights.`
                }
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
