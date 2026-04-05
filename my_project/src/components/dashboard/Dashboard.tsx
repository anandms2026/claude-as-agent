import React, { useEffect, useState } from 'react';

import { apiService } from '@/services/api';
import { formatDate } from '@/utils/helpers';
import type { ApiResponse } from '@/types';

interface StatCard {
  label: string;
  value: number | string;
  change?: number; // percentage change vs previous period
  unit?: string;
}

interface ActivityItem {
  id: string;
  actor: string;
  action: string;
  resource: string;
  timestamp: string;
}

interface DashboardData {
  stats: StatCard[];
  recentActivity: ActivityItem[];
}

export function Dashboard(): React.ReactElement {
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchDashboard(): Promise<void> {
      try {
        const response = await apiService.get<DashboardData>('/api/dashboard');
        if (!cancelled) {
          setData(response.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load dashboard data.');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void fetchDashboard();
    return () => {
      cancelled = true;
    };
  }, []);

  if (isLoading) {
    return <div role="status" aria-live="polite">Loading dashboard…</div>;
  }

  if (error) {
    return <div role="alert">{error}</div>;
  }

  if (!data) {
    return <div>No data available.</div>;
  }

  return (
    <main aria-label="Dashboard">
      <section aria-label="Key metrics">
        <h2>Overview</h2>
        <ul>
          {data.stats.map((stat) => (
            <li key={stat.label}>
              <span>{stat.label}</span>
              <strong>
                {stat.value}
                {stat.unit ? ` ${stat.unit}` : ''}
              </strong>
              {stat.change !== undefined && (
                <span aria-label={`${stat.change >= 0 ? 'up' : 'down'} ${Math.abs(stat.change)}%`}>
                  {stat.change >= 0 ? '+' : ''}
                  {stat.change}%
                </span>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Recent activity">
        <h2>Recent Activity</h2>
        <table>
          <thead>
            <tr>
              <th scope="col">Actor</th>
              <th scope="col">Action</th>
              <th scope="col">Resource</th>
              <th scope="col">Time</th>
            </tr>
          </thead>
          <tbody>
            {data.recentActivity.map((item) => (
              <tr key={item.id}>
                <td>{item.actor}</td>
                <td>{item.action}</td>
                <td>{item.resource}</td>
                <td>
                  <time dateTime={item.timestamp}>{formatDate(item.timestamp)}</time>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
