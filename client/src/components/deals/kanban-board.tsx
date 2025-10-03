import React from 'react';
import { 
  Card, 
  CardBody, 
  Button, 
  Chip,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem
} from '@heroui/react';
import { Icon } from '@iconify/react';

interface Deal {
  id: number;
  title: string;
  contact: string;
  amount: number;
  closeDate: string;
  stage: string;
  owner: string;
  probability: number;
}

interface KanbanBoardProps {
  stages: string[];
  dealsByStage: Record<string, Deal[]>;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({ stages, dealsByStage }) => {
  // Get stage color based on stage name
  const getStageColor = (stage: string) => {
    switch (stage) {
      case 'Prospect':
        return 'primary';
      case 'Negotiation':
        return 'warning';
      case 'Won':
        return 'success';
      case 'Lost':
        return 'danger';
      default:
        return 'default';
    }
  };
  
  // Get probability color
  const getProbabilityColor = (probability: number) => {
    if (probability >= 70) return 'success';
    if (probability >= 30) return 'warning';
    return 'danger';
  };
  
  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount);
  };
  
  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(date);
  };
  
  return (
    <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hidden">
      {stages.map((stage) => (
        <div key={stage} className="flex-shrink-0 w-80">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Chip color={getStageColor(stage)} variant="flat" size="sm">
                {dealsByStage[stage]?.length || 0}
              </Chip>
              <h3 className="font-semibold">{stage}</h3>
            </div>
            <Button isIconOnly size="sm" variant="light">
              <Icon icon="lucide:plus" className="text-default-500" />
            </Button>
          </div>
          
          <div className="space-y-3">
            {dealsByStage[stage]?.map((deal) => (
              <Card key={deal.id} className="border border-default-100 shadow-sm">
                <CardBody className="p-4">
                  <div className="flex justify-between items-start">
                    <h4 className="font-medium">{deal.title}</h4>
                    <Dropdown>
                      <DropdownTrigger>
                        <Button isIconOnly size="sm" variant="light">
                          <Icon icon="lucide:more-vertical" className="text-default-500" />
                        </Button>
                      </DropdownTrigger>
                      <DropdownMenu aria-label="Deal Actions">
                        <DropdownItem startContent={<Icon icon="lucide:eye" />}>
                          View Details
                        </DropdownItem>
                        <DropdownItem startContent={<Icon icon="lucide:edit" />}>
                          Edit
                        </DropdownItem>
                        <DropdownItem 
                          startContent={<Icon icon="lucide:arrow-right" />}
                          description="Move to next stage"
                        >
                          Move Forward
                        </DropdownItem>
                        <DropdownItem 
                          startContent={<Icon icon="lucide:trash" />}
                          className="text-danger"
                          color="danger"
                        >
                          Delete
                        </DropdownItem>
                      </DropdownMenu>
                    </Dropdown>
                  </div>
                  
                  <p className="text-default-500 text-sm mt-1">{deal.contact}</p>
                  
                  <div className="mt-3 flex justify-between items-center">
                    <div className="text-lg font-semibold">{formatCurrency(deal.amount)}</div>
                    <Chip 
                      color={getProbabilityColor(deal.probability)} 
                      variant="flat"
                      size="sm"
                    >
                      {deal.probability}%
                    </Chip>
                  </div>
                  
                  <div className="mt-3 flex justify-between items-center text-xs text-default-500">
                    <div className="flex items-center gap-1">
                      <Icon icon="lucide:calendar" className="text-default-400" />
                      <span>{formatDate(deal.closeDate)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Icon icon="lucide:user" className="text-default-400" />
                      <span>{deal.owner}</span>
                    </div>
                  </div>
                </CardBody>
              </Card>
            ))}
            
            {(!dealsByStage[stage] || dealsByStage[stage].length === 0) && (
              <div className="border border-dashed border-default-200 rounded-lg p-4 text-center text-default-400">
                <p>No deals in this stage</p>
                <Button size="sm" variant="flat" className="mt-2" startContent={<Icon icon="lucide:plus" />}>
                  Add Deal
                </Button>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};
