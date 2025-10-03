import React from 'react';
import { Card, CardBody, CardHeader, Spinner } from '@heroui/react';
import { Icon } from '@iconify/react';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { useGetEmployeesQuery, useGetDealsQuery, useGetTasksQuery } from '../store/api';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

export const DashboardPage: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  
  const { data: employees, isLoading: isLoadingEmployees } = useGetEmployeesQuery({
    limit: 5,
  }, { skip: !['Admin', 'HR'].includes(user?.role || '') });
  
  const { data: deals, isLoading: isLoadingDeals } = useGetDealsQuery({
    limit: 5,
  }, { skip: !['Admin', 'Sales'].includes(user?.role || '') });
  
  const { data: tasks, isLoading: isLoadingTasks } = useGetTasksQuery({
    limit: 5,
    status: 'open',
  });

  const isLoading = isLoadingEmployees || isLoadingDeals || isLoadingTasks;

  // Sample data for charts
  const dealStageData = {
    labels: ['Prospect', 'Negotiation', 'Won', 'Lost'],
    datasets: [
      {
        data: [12, 8, 5, 3],
        backgroundColor: [
          'rgba(54, 162, 235, 0.6)',
          'rgba(255, 206, 86, 0.6)',
          'rgba(75, 192, 192, 0.6)',
          'rgba(255, 99, 132, 0.6)',
        ],
        borderColor: [
          'rgba(54, 162, 235, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(255, 99, 132, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  const taskPriorityData = {
    labels: ['Low', 'Medium', 'High'],
    datasets: [
      {
        label: 'Tasks by Priority',
        data: [8, 15, 7],
        backgroundColor: [
          'rgba(75, 192, 192, 0.6)',
          'rgba(255, 206, 86, 0.6)',
          'rgba(255, 99, 132, 0.6)',
        ],
      },
    ],
  };

  const StatCard = ({ title, value, icon, color }: { title: string; value: string | number; icon: string; color: string }) => (
    <Card>
      <CardBody className="flex justify-between items-center">
        <div>
          <p className="text-default-500 text-sm">{title}</p>
          <p className="text-2xl font-semibold">{value}</p>
        </div>
        <div className={`p-3 rounded-full bg-${color}-100`}>
          <Icon icon={icon} className={`w-6 h-6 text-${color}-500`} />
        </div>
      </CardBody>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold mb-2">Dashboard</h1>
        <p className="text-default-500">Welcome back, {user?.name}!</p>
      </div>
      
      {isLoading ? (
        <div className="flex justify-center p-12">
          <Spinner size="lg" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Total Employees"
              value={employees?.totalCount || 0}
              icon="lucide:users"
              color="primary"
            />
            <StatCard
              title="Open Tasks"
              value={tasks?.totalCount || 0}
              icon="lucide:check-square"
              color="warning"
            />
            <StatCard
              title="Active Deals"
              value={deals?.totalCount || 0}
              icon="lucide:briefcase"
              color="success"
            />
            <StatCard
              title="Revenue (MTD)"
              value="$24,500"
              icon="lucide:dollar-sign"
              color="secondary"
            />
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <h3 className="text-lg font-semibold">Deals by Stage</h3>
              </CardHeader>
              <CardBody className="flex justify-center">
                <div className="w-64 h-64">
                  <Pie data={dealStageData} />
                </div>
              </CardBody>
            </Card>
            
            <Card>
              <CardHeader>
                <h3 className="text-lg font-semibold">Tasks by Priority</h3>
              </CardHeader>
              <CardBody>
                <Bar
                  data={taskPriorityData}
                  options={{
                    responsive: true,
                    plugins: {
                      legend: {
                        position: 'top' as const,
                      },
                    },
                  }}
                />
              </CardBody>
            </Card>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="flex justify-between">
                <h3 className="text-lg font-semibold">Recent Tasks</h3>
              </CardHeader>
              <CardBody>
                {tasks?.data?.length ? (
                  <ul className="space-y-2">
                    {tasks.data.map((task: any) => (
                      <li key={task.id} className="flex items-center gap-2 p-2 border-b">
                        <Icon icon="lucide:check-square" className="text-primary" />
                        <div>
                          <p className="font-medium">{task.title}</p>
                          <p className="text-xs text-default-500">Due: {new Date(task.dueDate).toLocaleDateString()}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 text-default-500">
                    <Icon icon="lucide:check-square" className="w-12 h-12 mb-2" />
                    <p>No tasks found</p>
                  </div>
                )}
              </CardBody>
            </Card>
            
            <Card>
              <CardHeader className="flex justify-between">
                <h3 className="text-lg font-semibold">Recent Deals</h3>
              </CardHeader>
              <CardBody>
                {deals?.data?.length ? (
                  <ul className="space-y-2">
                    {deals.data.map((deal: any) => (
                      <li key={deal.id} className="flex items-center justify-between p-2 border-b">
                        <div className="flex items-center gap-2">
                          <Icon icon="lucide:briefcase" className="text-primary" />
                          <div>
                            <p className="font-medium">{deal.title}</p>
                            <p className="text-xs text-default-500">{deal.contact?.name || 'No contact'}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">${deal.amount.toLocaleString()}</p>
                          <p className="text-xs text-default-500">{deal.stage}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 text-default-500">
                    <Icon icon="lucide:briefcase" className="w-12 h-12 mb-2" />
                    <p>No deals found</p>
                  </div>
                )}
              </CardBody>
            </Card>
          </div>
        </>
      )}
    </div>
  );
};
