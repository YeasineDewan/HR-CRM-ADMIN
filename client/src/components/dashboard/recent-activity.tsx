import React from 'react';
import { Card, CardBody, CardHeader, Avatar } from '@heroui/react';
import { Icon } from '@iconify/react';

interface ActivityItemProps {
  user: {
    name: string;
    avatar: string;
  };
  action: string;
  target: string;
  time: string;
  icon: string;
  iconColor: string;
}

const ActivityItem: React.FC<ActivityItemProps> = ({ user, action, target, time, icon, iconColor }) => {
  return (
    <div className="flex items-start space-x-4 py-3">
      <Avatar 
        src={user.avatar}
        fallback={<Icon icon="lucide:user" className="text-default-500 w-5 h-5" />}
        size="sm"
      />
      <div className="flex-1 min-w-0">
        <p className="text-sm">
          <span className="font-medium">{user.name}</span>
          <span className="text-default-500"> {action} </span>
          <span className="font-medium">{target}</span>
        </p>
        <p className="text-xs text-default-400 mt-1">{time}</p>
      </div>
      <div className={`p-2 rounded-full bg-${iconColor}-100`}>
        <Icon icon={icon} className={`text-${iconColor}-500 text-sm`} />
      </div>
    </div>
  );
};

export const RecentActivity: React.FC = () => {
  // In a real app, this data would come from API
  const activities = [
    {
      user: {
        name: "Jane Smith",
        avatar: "https://img.heroui.chat/image/avatar?w=40&h=40&u=1"
      },
      action: "created a new lead for",
      target: "Acme Corporation",
      time: "5 minutes ago",
      icon: "lucide:user-plus",
      iconColor: "primary"
    },
    {
      user: {
        name: "John Doe",
        avatar: "https://img.heroui.chat/image/avatar?w=40&h=40&u=2"
      },
      action: "closed a deal with",
      target: "TechStart Inc.",
      time: "2 hours ago",
      icon: "lucide:check-circle",
      iconColor: "success"
    },
    {
      user: {
        name: "Alex Johnson",
        avatar: "https://img.heroui.chat/image/avatar?w=40&h=40&u=3"
      },
      action: "submitted a leave request for",
      target: "Vacation",
      time: "Yesterday at 4:30 PM",
      icon: "lucide:calendar",
      iconColor: "warning"
    },
    {
      user: {
        name: "Sarah Williams",
        avatar: "https://img.heroui.chat/image/avatar?w=40&h=40&u=4"
      },
      action: "added a new employee",
      target: "Michael Brown",
      time: "Yesterday at 2:15 PM",
      icon: "lucide:user-plus",
      iconColor: "secondary"
    },
    {
      user: {
        name: "Robert Chen",
        avatar: "https://img.heroui.chat/image/avatar?w=40&h=40&u=5"
      },
      action: "updated the task",
      target: "Quarterly Report",
      time: "2 days ago",
      icon: "lucide:edit",
      iconColor: "primary"
    }
  ];
  
  return (
    <Card className="border border-default-100">
      <CardHeader className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Recent Activity</h3>
      </CardHeader>
      <CardBody className="divide-y divide-default-100">
        {activities.map((activity, index) => (
          <ActivityItem key={index} {...activity} />
        ))}
      </CardBody>
    </Card>
  );
};
