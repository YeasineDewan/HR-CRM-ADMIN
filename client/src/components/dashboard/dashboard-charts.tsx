import React, { useState, useEffect } from 'react';
import { Card, CardBody, CardHeader, Tabs, Tab, Button, Progress, Chip, Avatar } from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';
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
  RadialLinearScale,
} from 'chart.js';
import { Line, Bar, Doughnut, Radar } from 'react-chartjs-2';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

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
  ArcElement,
  RadialLinearScale
);

export const DashboardCharts: React.FC = () => {
  const [selectedTimeframe, setSelectedTimeframe] = useState('30d');
  const [chartType, setChartType] = useState('revenue');

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // Enhanced Revenue data with multiple metrics
  const revenueData = {
    labels: months,
    datasets: [
      {
        label: 'Revenue',
        data: [65000, 59000, 80000, 81000, 56000, 85000, 90000, 78000, 92000, 88000, 95000, 100000],
        borderColor: 'rgb(99, 102, 241)',
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        tension: 0.4,
        fill: true,
        pointBackgroundColor: 'rgb(99, 102, 241)',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 6,
        pointHoverRadius: 8,
      },
      {
        label: 'Target',
        data: [70000, 65000, 75000, 80000, 60000, 85000, 95000, 80000, 90000, 85000, 100000, 105000],
        borderColor: 'rgb(239, 68, 68)',
        backgroundColor: 'transparent',
        borderDash: [5, 5],
        tension: 0.4,
        pointRadius: 0,
      },
    ],
  };

  // Performance metrics data
  const performanceData = [
    { name: 'Q1', revenue: 240000, deals: 45, satisfaction: 4.2 },
    { name: 'Q2', revenue: 280000, deals: 52, satisfaction: 4.5 },
    { name: 'Q3', revenue: 320000, deals: 48, satisfaction: 4.3 },
    { name: 'Q4', revenue: 350000, deals: 61, satisfaction: 4.7 },
  ];

  // Department performance radar
  const departmentPerformance = {
    labels: ['Productivity', 'Quality', 'Innovation', 'Collaboration', 'Efficiency'],
    datasets: [
      {
        label: 'Engineering',
        data: [85, 90, 88, 82, 87],
        fill: true,
        backgroundColor: 'rgba(99, 102, 241, 0.2)',
        borderColor: 'rgba(99, 102, 241, 1)',
        borderWidth: 2,
        pointBackgroundColor: 'rgba(99, 102, 241, 1)',
      },
      {
        label: 'Sales',
        data: [92, 85, 78, 95, 88],
        fill: true,
        backgroundColor: 'rgba(16, 185, 129, 0.2)',
        borderColor: 'rgba(16, 185, 129, 1)',
        borderWidth: 2,
        pointBackgroundColor: 'rgba(16, 185, 129, 1)',
      },
      {
        label: 'Marketing',
        data: [88, 82, 92, 85, 80],
        fill: true,
        backgroundColor: 'rgba(245, 158, 11, 0.2)',
        borderColor: 'rgba(245, 158, 11, 1)',
        borderWidth: 2,
        pointBackgroundColor: 'rgba(245, 158, 11, 1)',
      },
    ],
  };

  // Deal conversion funnel
  const funnelData = [
    { name: 'Leads', value: 1000, color: '#6366f1' },
    { name: 'Qualified', value: 300, color: '#3b82f6' },
    { name: 'Proposal', value: 120, color: '#10b981' },
    { name: 'Negotiation', value: 45, color: '#f59e0b' },
    { name: 'Won', value: 28, color: '#ef4444' },
  ];

  return (
    <div className="space-y-6">
      {/* Chart Controls */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Analytics Dashboard</h2>
          <p className="text-default-500">Advanced insights and performance metrics</p>
        </div>
        <div className="flex gap-3">
          <Button
            variant={selectedTimeframe === '7d' ? 'solid' : 'flat'}
            size="sm"
            onClick={() => setSelectedTimeframe('7d')}
          >
            7 Days
          </Button>
          <Button
            variant={selectedTimeframe === '30d' ? 'solid' : 'flat'}
            size="sm"
            onClick={() => setSelectedTimeframe('30d')}
          >
            30 Days
          </Button>
          <Button
            variant={selectedTimeframe === '90d' ? 'solid' : 'flat'}
            size="sm"
            onClick={() => setSelectedTimeframe('90d')}
          >
            90 Days
          </Button>
          <Button
            variant="flat"
            startContent={<Icon icon="lucide:download" />}
            size="sm"
          >
            Export
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Main Revenue Chart */}
        <motion.div
          className="xl:col-span-2"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Card className="border border-default-100">
            <CardHeader className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold">Revenue Analytics</h3>
                <p className="text-default-500 text-sm">Revenue vs Target Performance</p>
              </div>
              <div className="flex gap-2">
                <Chip color="success" variant="flat" size="sm">+12.5% Growth</Chip>
                <Button variant="flat" size="sm" startContent={<Icon icon="lucide:settings" />}>
                  Configure
                </Button>
              </div>
            </CardHeader>
            <CardBody>
              <div className="h-80">
                <Line
                  data={revenueData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    interaction: {
                      intersect: false,
                      mode: 'index',
                    },
                    plugins: {
                      legend: {
                        display: true,
                        position: 'top',
                      },
                      tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: 'white',
                        bodyColor: 'white',
                        callbacks: {
                          label: (context) => `${context.dataset.label}: $${context.parsed.y.toLocaleString()}`
                        }
                      }
                    },
                    scales: {
                      y: {
                        beginAtZero: true,
                        ticks: {
                          callback: (value) => `$${(value as number)/1000}k`
                        },
                        grid: {
                          color: 'rgba(0, 0, 0, 0.1)',
                        }
                      },
                      x: {
                        grid: {
                          display: false,
                        }
                      }
                    },
                    elements: {
                      point: {
                        hoverBorderWidth: 3,
                      }
                    }
                  }}
                />
              </div>
            </CardBody>
          </Card>
        </motion.div>

        {/* KPI Summary Cards */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className="space-y-4">
            <Card className="border border-default-100">
              <CardBody className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-default-500 text-sm">Conversion Rate</p>
                    <p className="text-2xl font-bold">24.8%</p>
                    <Progress value={24.8} color="success" size="sm" className="mt-2" />
                  </div>
                  <div className="p-3 rounded-full bg-success-100">
                    <Icon icon="lucide:trending-up" className="text-success-500 text-xl" />
                  </div>
                </div>
              </CardBody>
            </Card>

            <Card className="border border-default-100">
              <CardBody className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-default-500 text-sm">Avg Deal Size</p>
                    <p className="text-2xl font-bold">$45.2K</p>
                    <p className="text-success text-xs mt-1">+8.3% vs last month</p>
                  </div>
                  <div className="p-3 rounded-full bg-primary-100">
                    <Icon icon="lucide:dollar-sign" className="text-primary-500 text-xl" />
                  </div>
                </div>
              </CardBody>
            </Card>

            <Card className="border border-default-100">
              <CardBody className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-default-500 text-sm">Sales Velocity</p>
                    <p className="text-2xl font-bold">18 days</p>
                    <p className="text-danger text-xs mt-1">-2 days vs target</p>
                  </div>
                  <div className="p-3 rounded-full bg-warning-100">
                    <Icon icon="lucide:clock" className="text-warning-500 text-xl" />
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>
        </motion.div>
      </div>

      {/* Advanced Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {/* Department Performance Radar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <Card className="border border-default-100">
            <CardHeader>
              <h3 className="text-lg font-semibold">Department Performance</h3>
              <p className="text-default-500 text-sm">Multi-dimensional analysis</p>
            </CardHeader>
            <CardBody>
              <div className="h-80">
                <Radar
                  data={departmentPerformance}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        position: 'bottom',
                      }
                    },
                    scales: {
                      r: {
                        beginAtZero: true,
                        max: 100,
                        ticks: {
                          stepSize: 20,
                        }
                      }
                    }
                  }}
                />
              </div>
            </CardBody>
          </Card>
        </motion.div>

        {/* Deal Conversion Funnel */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          <Card className="border border-default-100">
            <CardHeader>
              <h3 className="text-lg font-semibold">Sales Funnel</h3>
              <p className="text-default-500 text-sm">Lead to customer conversion</p>
            </CardHeader>
            <CardBody>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={funnelData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={100}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {funnelData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <RechartsTooltip
                      formatter={(value: number) => [`${value}`, 'Count']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 space-y-2">
                {funnelData.map((item, index) => (
                  <div key={index} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span>{item.name}</span>
                    </div>
                    <span className="font-medium">{item.value}</span>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
        </motion.div>

        {/* Quarterly Performance */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
        >
          <Card className="border border-default-100">
            <CardHeader>
              <h3 className="text-lg font-semibold">Quarterly Trends</h3>
              <p className="text-default-500 text-sm">Revenue and deal performance</p>
            </CardHeader>
            <CardBody>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={performanceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <RechartsTooltip />
                    <Area
                      yAxisId="left"
                      type="monotone"
                      dataKey="revenue"
                      stackId="1"
                      stroke="#6366f1"
                      fill="#6366f1"
                      fillOpacity={0.6}
                    />
                    <Area
                      yAxisId="right"
                      type="monotone"
                      dataKey="deals"
                      stackId="2"
                      stroke="#10b981"
                      fill="#10b981"
                      fillOpacity={0.6}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardBody>
          </Card>
        </motion.div>
      </div>

      {/* Task Management Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 1 }}
      >
        <Card className="border border-default-100">
          <CardHeader className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold">Task Management</h3>
              <p className="text-default-500 text-sm">Team productivity and task tracking</p>
            </div>
            <Button variant="flat" startContent={<Icon icon="lucide:plus" />}>
              Add Task
            </Button>
          </CardHeader>
          <CardBody>
            <Tabs aria-label="Task management">
              <Tab key="overview" title="Overview">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                  <div className="text-center p-4 bg-primary-50 rounded-lg">
                    <p className="text-2xl font-bold text-primary">24</p>
                    <p className="text-default-500 text-sm">Active Tasks</p>
                  </div>
                  <div className="text-center p-4 bg-success-50 rounded-lg">
                    <p className="text-2xl font-bold text-success">156</p>
                    <p className="text-default-500 text-sm">Completed This Month</p>
                  </div>
                  <div className="text-center p-4 bg-warning-50 rounded-lg">
                    <p className="text-2xl font-bold text-warning">89%</p>
                    <p className="text-default-500 text-sm">On-Time Completion</p>
                  </div>
                </div>
              </Tab>
              <Tab key="tasks" title="Recent Tasks">
                <div className="space-y-4 mt-4">
                  <TaskItem
                    title="Q4 Marketing Campaign Launch"
                    dueDate="Tomorrow"
                    priority="high"
                    owner="Sarah Johnson"
                    status="in-progress"
                    progress={75}
                  />
                  <TaskItem
                    title="Client Presentation Preparation"
                    dueDate="In 3 days"
                    priority="medium"
                    owner="Mike Chen"
                    status="pending"
                    progress={30}
                  />
                  <TaskItem
                    title="Monthly Sales Report"
                    dueDate="Next week"
                    priority="low"
                    owner="Emma Davis"
                    status="completed"
                    progress={100}
                  />
                </div>
              </Tab>
            </Tabs>
          </CardBody>
        </Card>
      </motion.div>
    </div>
  );
};

interface TaskItemProps {
  title: string;
  dueDate: string;
  priority: 'low' | 'medium' | 'high';
  owner: string;
  status: 'pending' | 'in-progress' | 'completed';
  progress: number;
}

const TaskItem: React.FC<TaskItemProps> = ({ title, dueDate, priority, owner, status, progress }) => {
  const priorityColors = {
    low: 'bg-success-100 text-success-600 border-success-200',
    medium: 'bg-warning-100 text-warning-600 border-warning-200',
    high: 'bg-danger-100 text-danger-600 border-danger-200',
  };

  const statusColors = {
    pending: 'bg-default-100 text-default-600',
    'in-progress': 'bg-primary-100 text-primary-600',
    completed: 'bg-success-100 text-success-600',
  };

  return (
    <motion.div
      className="p-4 border rounded-lg hover:shadow-md transition-shadow"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      whileHover={{ scale: 1.01 }}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <Avatar
            src={`https://img.heroui.com/avatars/avatar-${Math.floor(Math.random() * 10) + 1}.png`}
            size="sm"
          />
          <div>
            <h4 className="font-medium">{title}</h4>
            <p className="text-default-500 text-sm">Assigned to {owner}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Chip
            color={priority === 'high' ? 'danger' : priority === 'medium' ? 'warning' : 'success'}
            variant="flat"
            size="sm"
          >
            {priority}
          </Chip>
          <Chip
            className={statusColors[status]}
            variant="flat"
            size="sm"
          >
            {status.replace('-', ' ')}
          </Chip>
        </div>
      </div>

      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-default-500">Progress</span>
        <span className="text-sm font-medium">{progress}%</span>
      </div>
      <Progress value={progress} color="primary" size="sm" className="mb-3" />

      <div className="flex justify-between items-center text-xs text-default-500">
        <span>Due: {dueDate}</span>
        <div className="flex items-center gap-1">
          <Icon icon="lucide:clock" className="text-default-400" />
          <span>2 days left</span>
        </div>
      </div>
    </motion.div>
  );
};
