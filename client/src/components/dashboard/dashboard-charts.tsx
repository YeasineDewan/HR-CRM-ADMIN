import React from 'react';
import { Card, CardBody, CardHeader, Tabs, Tab } from '@heroui/react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

export const DashboardCharts: React.FC = () => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  // Revenue data
  const revenueData = {
    labels: months,
    datasets: [
      {
        label: 'Revenue',
        data: [65000, 59000, 80000, 81000, 56000, 85000, 90000, 78000, 92000, 88000, 95000, 100000],
        borderColor: 'rgb(99, 102, 241)',
        backgroundColor: 'rgba(99, 102, 241, 0.5)',
        tension: 0.3,
      },
    ],
  };
  
  // Deals data
  const dealsData = {
    labels: ['New', 'Qualified', 'Proposal', 'Won', 'Lost'],
    datasets: [
      {
        label: 'Deals',
        data: [12, 19, 8, 15, 5],
        backgroundColor: [
          'rgba(99, 102, 241, 0.6)',
          'rgba(59, 130, 246, 0.6)',
          'rgba(16, 185, 129, 0.6)',
          'rgba(245, 158, 11, 0.6)',
          'rgba(239, 68, 68, 0.6)',
        ],
        borderWidth: 1,
      },
    ],
  };
  
  // Employee department data
  const departmentData = {
    labels: ['Engineering', 'Sales', 'Marketing', 'HR', 'Finance', 'Operations'],
    datasets: [
      {
        label: 'Employees',
        data: [35, 25, 22, 10, 15, 17],
        backgroundColor: [
          'rgba(99, 102, 241, 0.6)',
          'rgba(59, 130, 246, 0.6)',
          'rgba(16, 185, 129, 0.6)',
          'rgba(245, 158, 11, 0.6)',
          'rgba(239, 68, 68, 0.6)',
          'rgba(124, 58, 237, 0.6)',
        ],
        borderColor: [
          'rgba(99, 102, 241, 1)',
          'rgba(59, 130, 246, 1)',
          'rgba(16, 185, 129, 1)',
          'rgba(245, 158, 11, 1)',
          'rgba(239, 68, 68, 1)',
          'rgba(124, 58, 237, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };
  
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Revenue Chart */}
      <Card className="border border-default-100">
        <CardHeader className="flex justify-between items-center">
          <h3 className="text-lg font-semibold">Revenue Overview</h3>
        </CardHeader>
        <CardBody>
          <div className="h-80">
            <Line 
              data={revenueData} 
              options={{
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                  y: {
                    beginAtZero: true,
                    ticks: {
                      callback: (value) => `$${value/1000}k`
                    }
                  }
                },
                plugins: {
                  tooltip: {
                    callbacks: {
                      label: (context) => `Revenue: $${context.parsed.y.toLocaleString()}`
                    }
                  }
                }
              }} 
            />
          </div>
        </CardBody>
      </Card>
      
      {/* Deals Chart */}
      <Card className="border border-default-100">
        <CardHeader className="flex justify-between items-center">
          <h3 className="text-lg font-semibold">Deals by Stage</h3>
        </CardHeader>
        <CardBody>
          <div className="h-80 flex items-center justify-center">
            <div className="w-full max-w-xs">
              <Doughnut 
                data={dealsData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'bottom',
                    }
                  }
                }}
              />
            </div>
          </div>
        </CardBody>
      </Card>
      
      {/* Employees by Department */}
      <Card className="border border-default-100">
        <CardHeader className="flex justify-between items-center">
          <h3 className="text-lg font-semibold">Employees by Department</h3>
        </CardHeader>
        <CardBody>
          <div className="h-80">
            <Bar 
              data={departmentData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    display: false
                  }
                }
              }}
            />
          </div>
        </CardBody>
      </Card>
      
      {/* Tasks Overview */}
      <Card className="border border-default-100">
        <CardHeader className="flex justify-between items-center">
          <h3 className="text-lg font-semibold">Tasks Overview</h3>
        </CardHeader>
        <CardBody>
          <Tabs aria-label="Task options">
            <Tab key="pending" title="Pending">
              <div className="p-4 space-y-4">
                <TaskItem 
                  title="Review Q2 Marketing Plan" 
                  dueDate="Today" 
                  priority="high" 
                  owner="Jane Smith"
                />
                <TaskItem 
                  title="Interview candidates for Developer role" 
                  dueDate="Tomorrow" 
                  priority="medium" 
                  owner="You"
                />
                <TaskItem 
                  title="Prepare monthly sales report" 
                  dueDate="In 2 days" 
                  priority="high" 
                  owner="You"
                />
                <TaskItem 
                  title="Client meeting with Acme Corp" 
                  dueDate="Next week" 
                  priority="medium" 
                  owner="John Doe"
                />
              </div>
            </Tab>
            <Tab key="completed" title="Completed">
              <div className="p-4 space-y-4">
                <TaskItem 
                  title="Update employee handbook" 
                  dueDate="Yesterday" 
                  priority="medium" 
                  owner="You"
                  completed
                />
                <TaskItem 
                  title="Quarterly performance reviews" 
                  dueDate="Last week" 
                  priority="high" 
                  owner="You"
                  completed
                />
                <TaskItem 
                  title="Onboard new marketing team member" 
                  dueDate="Last week" 
                  priority="medium" 
                  owner="Jane Smith"
                  completed
                />
              </div>
            </Tab>
          </Tabs>
        </CardBody>
      </Card>
    </div>
  );
};

interface TaskItemProps {
  title: string;
  dueDate: string;
  priority: 'low' | 'medium' | 'high';
  owner: string;
  completed?: boolean;
}

const TaskItem: React.FC<TaskItemProps> = ({ title, dueDate, priority, owner, completed }) => {
  const priorityColors = {
    low: 'bg-success-100 text-success-600',
    medium: 'bg-warning-100 text-warning-600',
    high: 'bg-danger-100 text-danger-600',
  };
  
  return (
    <div className={`p-3 border rounded-md ${completed ? 'bg-default-50' : 'bg-white'}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <div className={`w-4 h-4 rounded-full mr-3 ${completed ? 'bg-success-500' : 'border border-default-300'}`}>
            {completed && <Icon icon="lucide:check" className="text-white text-xs" />}
          </div>
          <span className={completed ? 'line-through text-default-400' : ''}>{title}</span>
        </div>
        <span className={`text-xs px-2 py-1 rounded ${priorityColors[priority]}`}>
          {priority}
        </span>
      </div>
      <div className="mt-2 flex justify-between text-xs text-default-500">
        <span>Due: {dueDate}</span>
        <span>Owner: {owner}</span>
      </div>
    </div>
  );
};
