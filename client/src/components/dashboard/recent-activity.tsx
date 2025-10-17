import React, { useState, useEffect } from 'react';
import { Card, CardBody, CardHeader, Avatar, Button, Tabs, Tab, Badge, Chip } from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';

interface ActivityItemProps {
  user: {
    name: string;
    avatar: string;
    role?: string;
  };
  action: string;
  target: string;
  time: string;
  icon: string;
  iconColor: string;
  type: 'user' | 'deal' | 'task' | 'system' | 'document';
  metadata?: {
    amount?: string;
    priority?: string;
    status?: string;
  };
  isNew?: boolean;
}

const ActivityItem: React.FC<ActivityItemProps> = ({
  user,
  action,
  target,
  time,
  icon,
  iconColor,
  type,
  metadata,
  isNew
}) => {
  const getTypeColor = (type: string) => {
    switch (type) {
      case 'user': return 'bg-blue-50 border-blue-200';
      case 'deal': return 'bg-green-50 border-green-200';
      case 'task': return 'bg-orange-50 border-orange-200';
      case 'system': return 'bg-purple-50 border-purple-200';
      case 'document': return 'bg-indigo-50 border-indigo-200';
      default: return 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <motion.div
      className={`flex items-start space-x-4 py-4 px-2 rounded-lg transition-colors hover:bg-default-50 ${getTypeColor(type)} ${isNew ? 'border-l-4 border-primary' : ''}`}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      whileHover={{ scale: 1.01 }}
    >
      <div className="relative">
        <Avatar
          src={user.avatar}
          fallback={<Icon icon="lucide:user" className="text-default-500 w-5 h-5" />}
          size="sm"
        />
        {isNew && (
          <Badge
            color="primary"
            size="sm"
            className="absolute -top-1 -right-1"
          >
            <Icon icon="lucide:dot" className="w-2 h-2" />
          </Badge>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <p className="text-sm">
            <span className="font-semibold text-default-900">{user.name}</span>
            {user.role && (
              <span className="text-xs text-default-500 ml-1">({user.role})</span>
            )}
            <span className="text-default-600"> {action} </span>
            <span className="font-medium text-default-900">{target}</span>
          </p>
          {metadata?.amount && (
            <Chip size="sm" color="success" variant="flat">
              {metadata.amount}
            </Chip>
          )}
        </div>

        <div className="flex items-center justify-between">
          <p className="text-xs text-default-500 flex items-center gap-1">
            <Icon icon="lucide:clock" className="w-3 h-3" />
            {time}
          </p>

          {metadata?.priority && (
            <Chip
              size="sm"
              color={metadata.priority === 'high' ? 'danger' : metadata.priority === 'medium' ? 'warning' : 'success'}
              variant="flat"
            >
              {metadata.priority}
            </Chip>
          )}

          {metadata?.status && (
            <Chip size="sm" variant="flat" className="text-xs">
              {metadata.status}
            </Chip>
          )}
        </div>
      </div>

      <motion.div
        className={`p-2 rounded-full bg-${iconColor}-100`}
        whileHover={{ rotate: 15 }}
        transition={{ type: "spring", stiffness: 400 }}
      >
        <Icon icon={icon} className={`text-${iconColor}-500 text-sm`} />
      </motion.div>
    </motion.div>
  );
};

export const RecentActivity: React.FC = () => {
  const [activities, setActivities] = useState([
    {
      user: {
        name: "Jane Smith",
        avatar: "https://img.heroui.com/avatars/avatar-1.png",
        role: "Sales Manager"
      },
      action: "created a new lead for",
      target: "Acme Corporation",
      time: "5 minutes ago",
      icon: "lucide:user-plus",
      iconColor: "primary",
      type: "user" as const,
      metadata: { amount: "$50K" },
      isNew: true
    },
    {
      user: {
        name: "John Doe",
        avatar: "https://img.heroui.com/avatars/avatar-2.png",
        role: "Senior Developer"
      },
      action: "closed a deal with",
      target: "TechStart Inc.",
      time: "2 hours ago",
      icon: "lucide:check-circle",
      iconColor: "success",
      type: "deal" as const,
      metadata: { amount: "$125K" },
      isNew: false
    },
    {
      user: {
        name: "Alex Johnson",
        avatar: "https://img.heroui.com/avatars/avatar-3.png",
        role: "HR Specialist"
      },
      action: "submitted a leave request for",
      target: "Annual Vacation",
      time: "Yesterday at 4:30 PM",
      icon: "lucide:calendar",
      iconColor: "warning",
      type: "user" as const,
      metadata: { status: "Pending Approval" },
      isNew: false
    },
    {
      user: {
        name: "Sarah Williams",
        avatar: "https://img.heroui.com/avatars/avatar-4.png",
        role: "Recruiter"
      },
      action: "added a new employee",
      target: "Michael Brown",
      time: "Yesterday at 2:15 PM",
      icon: "lucide:user-plus",
      iconColor: "secondary",
      type: "user" as const,
      metadata: { status: "Onboarding" },
      isNew: false
    },
    {
      user: {
        name: "Robert Chen",
        avatar: "https://img.heroui.com/avatars/avatar-5.png",
        role: "Project Manager"
      },
      action: "updated the task",
      target: "Q4 Marketing Campaign",
      time: "2 days ago",
      icon: "lucide:edit",
      iconColor: "primary",
      type: "task" as const,
      metadata: { priority: "high", status: "In Progress" },
      isNew: false
    },
    {
      user: {
        name: "Emma Davis",
        avatar: "https://img.heroui.com/avatars/avatar-6.png",
        role: "System Admin"
      },
      action: "deployed system update",
      target: "Version 2.1.4",
      time: "3 days ago",
      icon: "lucide:server",
      iconColor: "purple",
      type: "system" as const,
      metadata: { status: "Completed" },
      isNew: false
    },
    {
      user: {
        name: "David Lee",
        avatar: "https://img.heroui.com/avatars/avatar-7.png",
        role: "Content Writer"
      },
      action: "uploaded document",
      target: "Brand Guidelines v3.pdf",
      time: "4 days ago",
      icon: "lucide:file-text",
      iconColor: "indigo",
      type: "document" as const,
      metadata: { status: "Shared" },
      isNew: false
    }
  ]);

  const [filter, setFilter] = useState('all');
  const [newActivitiesCount, setNewActivitiesCount] = useState(0);

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate new activity
      const shouldAddNew = Math.random() > 0.8;
      if (shouldAddNew) {
        const newActivity = {
          user: {
            name: "Lisa Wong",
            avatar: "https://img.heroui.com/avatars/avatar-8.png",
            role: "Marketing Lead"
          },
          action: "scheduled a meeting for",
          target: "Product Launch Review",
          time: "Just now",
          icon: "lucide:calendar-plus",
          iconColor: "success",
          type: "task" as const,
          metadata: { priority: "medium" },
          isNew: true
        };
        setActivities(prev => [newActivity, ...prev.slice(0, -1)]);
        setNewActivitiesCount(prev => prev + 1);
      }
    }, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const filteredActivities = activities.filter(activity => {
    if (filter === 'all') return true;
    return activity.type === filter;
  });

  const markAllAsRead = () => {
    setActivities(prev => prev.map(activity => ({ ...activity, isNew: false })));
    setNewActivitiesCount(0);
  };

  return (
    <Card className="border border-default-100">
      <CardHeader className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold">Activity Feed</h3>
          {newActivitiesCount > 0 && (
            <Badge color="primary" size="sm">
              {newActivitiesCount} new
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="flat"
            size="sm"
            onClick={markAllAsRead}
            isDisabled={newActivitiesCount === 0}
          >
            Mark Read
          </Button>
          <Button variant="flat" size="sm" startContent={<Icon icon="lucide:settings" />}>
            Filter
          </Button>
        </div>
      </CardHeader>
      <CardBody>
        <Tabs
          aria-label="Activity filters"
          selectedKey={filter}
          onSelectionChange={(key) => setFilter(key as string)}
          className="mb-4"
        >
          <Tab key="all" title={`All (${activities.length})`} />
          <Tab key="user" title={`Users (${activities.filter(a => a.type === 'user').length})`} />
          <Tab key="deal" title={`Deals (${activities.filter(a => a.type === 'deal').length})`} />
          <Tab key="task" title={`Tasks (${activities.filter(a => a.type === 'task').length})`} />
          <Tab key="system" title={`System (${activities.filter(a => a.type === 'system').length})`} />
        </Tabs>

        <div className="space-y-1 max-h-96 overflow-y-auto">
          {filteredActivities.length === 0 ? (
            <div className="text-center py-8 text-default-500">
              <Icon icon="lucide:inbox" className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>No activities found for this filter</p>
            </div>
          ) : (
            filteredActivities.map((activity, index) => (
              <ActivityItem key={index} {...activity} />
            ))
          )}
        </div>

        <div className="mt-4 pt-4 border-t border-default-200">
          <Button
            variant="flat"
            fullWidth
            startContent={<Icon icon="lucide:arrow-down" />}
          >
            Load More Activities
          </Button>
        </div>
      </CardBody>
    </Card>
  );
};
