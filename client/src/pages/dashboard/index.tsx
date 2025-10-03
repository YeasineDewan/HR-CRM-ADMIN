import React from 'react';
import { Card, CardBody, CardHeader, Spinner } from '@heroui/react';
import { Icon } from '@iconify/react';
import { useGetMeQuery } from '../../store/api';
import { DashboardMetrics } from '../../components/dashboard/dashboard-metrics';
import { DashboardCharts } from '../../components/dashboard/dashboard-charts';
import { RecentActivity } from '../../components/dashboard/recent-activity';

export const DashboardPage: React.FC = () => {
  const { data: user, isLoading } = useGetMeQuery();
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner size="lg" color="primary" />
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-default-500">Welcome back, {user?.name}!</p>
      </div>
      
      {/* Metrics */}
      <DashboardMetrics />
      
      {/* Charts */}
      <DashboardCharts />
      
      {/* Recent Activity */}
      <RecentActivity />
    </div>
  );
};
