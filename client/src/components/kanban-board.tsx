import React from 'react';
import { Card, CardBody, CardHeader, Button } from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';

interface KanbanItem {
  id: string;
  title: string;
  content?: React.ReactNode;
}

interface KanbanColumnProps {
  title: string;
  items: KanbanItem[];
  onAddItem?: () => void;
  onItemClick?: (item: KanbanItem) => void;
  color?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger';
}

const KanbanColumn: React.FC<KanbanColumnProps> = ({
  title,
  items,
  onAddItem,
  onItemClick,
  color = 'default',
}) => {
  return (
    <div className="flex flex-col h-full min-w-[280px] max-w-[320px]">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-md font-semibold flex items-center gap-2">
          <span className={`inline-block w-3 h-3 rounded-full bg-${color}`}></span>
          {title}
          <span className="text-xs font-normal text-default-500 bg-default-100 px-2 py-0.5 rounded-full">
            {items.length}
          </span>
        </h3>
        {onAddItem && (
          <Button
            isIconOnly
            size="sm"
            variant="light"
            onPress={onAddItem}
            aria-label={`Add to ${title}`}
          >
            <Icon icon="lucide:plus" className="w-4 h-4" />
          </Button>
        )}
      </div>
      <div className="bg-default-50 rounded-lg p-2 flex-grow overflow-y-auto max-h-[calc(100vh-220px)]">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-default-400 text-sm">
            <Icon icon="lucide:inbox" className="w-8 h-8 mb-2" />
            <p>No items</p>
          </div>
        ) : (
          <div className="space-y-2">
            {items.map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                whileHover={{ scale: 1.02 }}
                onClick={() => onItemClick?.(item)}
              >
                <Card 
                  shadow="sm" 
                  isPressable={!!onItemClick}
                  className="overflow-visible"
                >
                  <CardBody className="p-3">
                    <h4 className="font-medium text-sm">{item.title}</h4>
                    {item.content}
                  </CardBody>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface KanbanBoardProps {
  columns: {
    id: string;
    title: string;
    items: KanbanItem[];
    color?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger';
  }[];
  onAddItem?: (columnId: string) => void;
  onItemClick?: (item: KanbanItem, columnId: string) => void;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  columns,
  onAddItem,
  onItemClick,
}) => {
  return (
    <div className="flex gap-4 overflow-x-auto pb-4 h-full">
      {columns.map((column) => (
        <KanbanColumn
          key={column.id}
          title={column.title}
          items={column.items}
          color={column.color}
          onAddItem={onAddItem ? () => onAddItem(column.id) : undefined}
          onItemClick={onItemClick ? (item) => onItemClick(item, column.id) : undefined}
        />
      ))}
    </div>
  );
};
