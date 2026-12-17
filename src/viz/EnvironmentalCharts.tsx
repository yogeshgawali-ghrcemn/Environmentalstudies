import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  type ChartOptions,
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import { useLearningStore } from '../store/learningStore';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
);

interface BarChartProps {
  title: string;
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor: string | string[];
    borderColor?: string | string[];
  }[];
  yLabel?: string;
}

export function EcoBarChart({ title, labels, datasets, yLabel }: BarChartProps) {
  const theme = useLearningStore((s) => s.theme);
  const textColor = theme === 'dark' ? '#e2e8f0' : '#1e293b';
  const gridColor = theme === 'dark' ? 'rgba(148,163,184,0.18)' : 'rgba(100,116,139,0.14)';

  const options: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: textColor, font: { size: 12 } } },
      title: { display: true, text: title, color: textColor, font: { size: 13, weight: 'bold' } },
    },
    scales: {
      x: { ticks: { color: textColor }, grid: { color: gridColor } },
      y: {
        ticks: { color: textColor },
        grid: { color: gridColor },
        title: yLabel ? { display: true, text: yLabel, color: textColor } : undefined,
      },
    },
  };

  return (
    <div className="h-64 w-full">
      <Bar
        options={options}
        data={{
          labels,
          datasets: datasets.map((d) => ({
            ...d,
            borderRadius: 6,
            borderWidth: 1,
          })),
        }}
      />
    </div>
  );
}

interface LineChartProps {
  title: string;
  labels: (string | number)[];
  datasets: {
    label: string;
    data: number[];
    borderColor: string;
    backgroundColor: string;
    fill?: boolean;
  }[];
  yLabel?: string;
}

export function EcoLineChart({ title, labels, datasets, yLabel }: LineChartProps) {
  const theme = useLearningStore((s) => s.theme);
  const textColor = theme === 'dark' ? '#e2e8f0' : '#1e293b';
  const gridColor = theme === 'dark' ? 'rgba(148,163,184,0.18)' : 'rgba(100,116,139,0.14)';

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: textColor, font: { size: 12 } } },
      title: { display: true, text: title, color: textColor, font: { size: 13, weight: 'bold' } },
    },
    scales: {
      x: { ticks: { color: textColor }, grid: { color: gridColor } },
      y: {
        ticks: { color: textColor },
        grid: { color: gridColor },
        title: yLabel ? { display: true, text: yLabel, color: textColor } : undefined,
      },
    },
  };

  return (
    <div className="h-64 w-full">
      <Line
        options={options}
        data={{
          labels,
          datasets: datasets.map((d) => ({
            ...d,
            tension: 0.3,
            pointRadius: 3,
          })),
        }}
      />
    </div>
  );
}

interface DoughnutChartProps {
  title: string;
  labels: string[];
  data: number[];
  colors: string[];
}

export function EcoDoughnutChart({ title, labels, data, colors }: DoughnutChartProps) {
  const theme = useLearningStore((s) => s.theme);
  const textColor = theme === 'dark' ? '#e2e8f0' : '#1e293b';

  const options: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom', labels: { color: textColor, boxWidth: 12, font: { size: 11 } } },
      title: { display: true, text: title, color: textColor, font: { size: 13, weight: 'bold' } },
    },
  };

  return (
    <div className="h-60 w-full">
      <Doughnut
        options={options}
        data={{
          labels,
          datasets: [
            {
              data,
              backgroundColor: colors,
              borderWidth: 2,
              borderColor: theme === 'dark' ? '#0f172a' : '#ffffff',
            },
          ],
        }}
      />
    </div>
  );
}
