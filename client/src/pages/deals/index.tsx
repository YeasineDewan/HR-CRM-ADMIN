import React from 'react';
import { 
  Button, 
  Card, 
  CardHeader, 
  CardBody,
  Chip,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Input
} from '@heroui/react';
import { Icon } from '@iconify/react';
import { KanbanBoard } from '../../components/deals/kanban-board';

export const DealsPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = React.useState('');
  
  // Mock data - in a real app, this would come from an API
  const dealStages = ['Prospect', 'Negotiation', 'Won', 'Lost'];
  
  const deals = [
    { 
      id: 1, 
      title: 'Enterprise Software License', 
      contact: 'Acme Corp', 
      amount: 75000, 
      closeDate: '2023-06-30', 
      stage: 'Prospect',
      owner: 'John Doe',
      probability: 20
    },
    { 
      id: 2, 
      title: 'Consulting Services', 
      contact: 'TechStart Inc', 
      amount: 45000, 
      closeDate: '2023-05-15', 
      stage: 'Negotiation',
      owner: 'Jane Smith',
      probability: 60
    },
    { 
      id: 3, 
      title: 'Cloud Migration Project', 
      contact: 'Global Industries', 
      amount: 120000, 
      closeDate: '2023-07-22', 
      stage: 'Prospect',
      owner: 'Robert Johnson',
      probability: 30
    },
    { 
      id: 4, 
      title: 'Annual Support Contract', 
      contact: 'Innovate LLC', 
      amount: 35000, 
      closeDate: '2023-04-10', 
      stage: 'Won',
      owner: 'John Doe',
      probability: 100
    },
    { 
      id: 5, 
      title: 'Hardware Upgrade', 
      contact: 'City Services', 
      amount: 85000, 
      closeDate: '2023-08-05', 
      stage: 'Negotiation',
      owner: 'Jane Smith',
      probability: 75
    },
    { 
      id: 6, 
      title: 'Security Assessment', 
      contact: 'Financial Group', 
      amount: 25000, 
      closeDate: '2023-05-30', 
      stage: 'Lost',
      owner: 'Robert Johnson',
      probability: 0
    },
    { 
      id: 7, 
      title: 'Mobile App Development', 
      contact: 'Retail Chain Inc', 
      amount: 65000, 
      closeDate: '2023-09-15', 
      stage: 'Prospect',
      owner: 'Emily Davis',
      probability: 25
    },
    { 
      id: 8, 
      title: 'Data Analytics Platform', 
      contact: 'Healthcare Solutions', 
      amount: 95000, 
      closeDate: '2023-07-10', 
      stage: 'Negotiation',
      owner: 'Michael Brown',
      probability: 65
    },
    { 
      id: 9, 
      title: 'Training Program', 
      contact: 'Education Services', 
      amount: 18000, 
      closeDate: '2023-06-05', 
      stage: 'Won',
      owner: 'Sarah Wilson',
      probability: 100
    },
    { 
      id: 10, 
      title: 'Network Infrastructure', 
      contact: 'Manufacturing Co', 
      amount: 110000, 
      closeDate: '2023-08-22', 
      stage: 'Prospect',
      owner: 'David Lee',
      probability: 15
    },
  ];
  
  // Filter deals based on search query
  const filteredDeals = deals.filter(deal => 
    deal.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    deal.contact.toLowerCase().includes(searchQuery.toLowerCase()) ||
    deal.owner.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  // Group deals by stage
  const dealsByStage = dealStages.reduce((acc: Record<string, any[]>, stage) => {
    acc[stage] = filteredDeals.filter(deal => deal.stage === stage);
    return acc;
  }, {});
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Deals</h1>
          <p className="text-default-500">Manage your sales pipeline</p>
        </div>
        <Button color="primary" startContent={<Icon icon="lucide:plus" />}>
          Add Deal
        </Button>
      </div>
      
      <Card className="border border-default-100">
        <CardHeader className="flex justify-between items-center">
          <Input
            placeholder="Search deals..."
            value={searchQuery}
            onValueChange={setSearchQuery}
            startContent={<Icon icon="lucide:search" className="text-default-400" />}
            className="max-w-xs"
          />
          <div className="flex gap-3">
            <Button variant="flat" startContent={<Icon icon="lucide:filter" />}>
              Filter
            </Button>
            <Button variant="flat" startContent={<Icon icon="lucide:bar-chart-2" />}>
              Reports
            </Button>
          </div>
        </CardHeader>
        <CardBody>
          <KanbanBoard stages={dealStages} dealsByStage={dealsByStage} />
        </CardBody>
      </Card>
    </div>
  );
};
