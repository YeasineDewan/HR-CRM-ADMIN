import React from 'react';
import { Card, CardBody } from '@heroui/react';
import { Icon } from '@iconify/react';

interface MetricCardProps {
  title: string;
  value: string | number;
  change?: string;
  isPositive?: boolean;
  icon: string;
  iconColor: string;
}

const MetricCard: React.FC<MetricCardProps> = ({ 
  title, 
  value, 
  change, 
  isPositive = true, 
  icon, 
  iconColor 
}) => {
  return (
    <Card className="border border-default-100">
      <CardBody className="flex justify-between items-center p-6">
        <div>
          <p className="text-default-500 text-sm">{title}</p>
          <p className="text-2xl font-semibold mt-1">{value}</p>
          {change && (
            <div className="flex items-center mt-2">
              <Icon 
                icon={isPositive ? "lucide:trending-up" : "lucide:trending-down"} 
                className={`mr-1 ${isPositive ? "text-success" : "text-danger"}`} 
              />
              <span className={`text-xs ${isPositive ? "text-success" : "text-danger"}`}>
                {change} {isPositive ? "increase" : "decrease"}
              </span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-full bg-${iconColor}-100`}>
          <Icon icon={icon} className={`text-${iconColor}-500 text-2xl`} />
        </div>
      </CardBody>
    </Card>
  );
};

export const DashboardMetrics: React.FC = () => {
  // In a real app, this data would come from API
  const metrics = [
    {
      title: "Total Employees",
      value: 124,
      change: "5%",
      isPositive: true,
      icon: "lucide:users",
      iconColor: "primary"
    },
    {
      title: "Open Deals",
      value: 42,
      change: "12%",
      isPositive: true,
      icon: "lucide:briefcase",
      iconColor: "success"
    },
    {
      title: "Pending Tasks",
      value: 18,
      change: "3%",
      isPositive: false,
      icon: "lucide:check-square",
      iconColor: "warning"
    },
    {
      title: "Leave Requests",
      value: 7,
      change: "2%",
      isPositive: true,
      icon: "lucide:calendar",
      iconColor: "secondary"
    }
  ];
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {metrics.map((metric, index) => (
        <MetricCard key={index} {...metric} />
      ))}
    </div>
  );
};
