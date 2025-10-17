import React, { useState, useEffect } from 'react';
import { Card, CardBody, Progress, Tooltip, Button } from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';

interface MetricCardProps {
  title: string;
  value: string | number;
  change?: string;
  isPositive?: boolean;
  icon: string;
  iconColor: string;
  target?: number;
  current?: number;
  trend?: number[];
  description?: string;
  onClick?: () => void;
}

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  change,
  isPositive = true,
  icon,
  iconColor,
  target,
  current,
  trend,
  description,
  onClick
}) => {
  const [animatedValue, setAnimatedValue] = useState(0);
  const numericValue = typeof value === 'string' ? parseFloat(value.replace(/[^0-9.-]+/g, '')) || 0 : value;

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedValue(numericValue);
    }, 500);
    return () => clearTimeout(timer);
  }, [numericValue]);

  const progressValue = target && current ? (current / target) * 100 : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      whileHover={{ scale: 1.02 }}
      className="cursor-pointer"
      onClick={onClick}
    >
      <Card className="border border-default-100 hover:shadow-lg transition-shadow duration-300">
        <CardBody className="flex justify-between items-center p-6">
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <p className="text-default-500 text-sm font-medium">{title}</p>
              {description && (
                <Tooltip content={description}>
                  <Icon icon="lucide:info" className="text-default-400 text-sm" />
                </Tooltip>
              )}
            </div>
            <motion.p
              className="text-3xl font-bold mt-1"
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            >
              {typeof value === 'number' ? animatedValue.toLocaleString() : value}
            </motion.p>

            {change && (
              <motion.div
                className="flex items-center mt-3"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                <Icon
                  icon={isPositive ? "lucide:trending-up" : "lucide:trending-down"}
                  className={`mr-1 ${isPositive ? "text-success" : "text-danger"}`}
                />
                <span className={`text-sm font-medium ${isPositive ? "text-success" : "text-danger"}`}>
                  {change}
                </span>
                <span className="text-default-400 text-xs ml-1">vs last month</span>
              </motion.div>
            )}

            {target && current && (
              <div className="mt-3">
                <div className="flex justify-between text-xs text-default-500 mb-1">
                  <span>Progress</span>
                  <span>{Math.round(progressValue)}%</span>
                </div>
                <Progress
                  value={progressValue}
                  color={progressValue > 80 ? "success" : progressValue > 50 ? "warning" : "primary"}
                  size="sm"
                  className="h-2"
                />
              </div>
            )}

            {trend && trend.length > 0 && (
              <div className="mt-3 flex items-center space-x-1">
                {trend.slice(-7).map((value, index) => (
                  <motion.div
                    key={index}
                    className={`h-1 w-2 rounded-full ${
                      value > 0 ? 'bg-success' : value < 0 ? 'bg-danger' : 'bg-default-300'
                    }`}
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ delay: index * 0.1 }}
                  />
                ))}
              </div>
            )}
          </div>

          <motion.div
            className={`p-4 rounded-2xl bg-gradient-to-br from-${iconColor}-500/20 to-${iconColor}-600/20`}
            whileHover={{ rotate: 5 }}
            transition={{ type: "spring", stiffness: 400 }}
          >
            <Icon icon={icon} className={`text-${iconColor}-500 text-3xl`} />
          </motion.div>
        </CardBody>
      </Card>
    </motion.div>
  );
};

export const DashboardMetrics: React.FC = () => {
  const [metrics, setMetrics] = useState([
    {
      title: "Total Employees",
      value: 124,
      change: "+5.2%",
      isPositive: true,
      icon: "lucide:users",
      iconColor: "primary",
      target: 150,
      current: 124,
      trend: [2, -1, 3, 2, 4, 1, 3],
      description: "Active employees in the organization"
    },
    {
      title: "Open Deals",
      value: 42,
      change: "+12.8%",
      isPositive: true,
      icon: "lucide:briefcase",
      iconColor: "success",
      target: 50,
      current: 42,
      trend: [1, 2, -1, 3, 2, 4, 2],
      description: "Active deals in the sales pipeline"
    },
    {
      title: "Pending Tasks",
      value: 18,
      change: "-3.1%",
      isPositive: false,
      icon: "lucide:check-square",
      iconColor: "warning",
      target: 20,
      current: 18,
      trend: [-1, 2, -2, 1, -1, 1, -1],
      description: "Tasks awaiting completion"
    },
    {
      title: "Revenue This Month",
      value: "$89,450",
      change: "+18.7%",
      isPositive: true,
      icon: "lucide:dollar-sign",
      iconColor: "secondary",
      target: 100000,
      current: 89450,
      trend: [5, 3, 7, 4, 8, 6, 9],
      description: "Monthly recurring revenue"
    }
  ]);

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(prev => prev.map(metric => ({
        ...metric,
        value: typeof metric.value === 'number'
          ? metric.value + Math.floor(Math.random() * 3) - 1
          : metric.value
      })));
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const handleMetricClick = (metric: any) => {
    // Navigate to detailed view or open modal
    console.log('Navigate to detailed view for:', metric.title);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Key Metrics</h2>
          <p className="text-default-500">Real-time business insights</p>
        </div>
        <Button variant="flat" startContent={<Icon icon="lucide:settings" />}>
          Customize
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, index) => (
          <MetricCard
            key={index}
            {...metric}
            onClick={() => handleMetricClick(metric)}
          />
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Button
          variant="flat"
          startContent={<Icon icon="lucide:plus" />}
          className="h-16 flex-col"
        >
          <span className="text-sm font-medium">Add Employee</span>
        </Button>
        <Button
          variant="flat"
          startContent={<Icon icon="lucide:briefcase" />}
          className="h-16 flex-col"
        >
          <span className="text-sm font-medium">New Deal</span>
        </Button>
        <Button
          variant="flat"
          startContent={<Icon icon="lucide:check-square" />}
          className="h-16 flex-col"
        >
          <span className="text-sm font-medium">Create Task</span>
        </Button>
        <Button
          variant="flat"
          startContent={<Icon icon="lucide:calendar" />}
          className="h-16 flex-col"
        >
          <span className="text-sm font-medium">Schedule Meeting</span>
        </Button>
      </div>
    </div>
  );
};
