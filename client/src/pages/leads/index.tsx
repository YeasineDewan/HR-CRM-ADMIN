import React, { useState, useEffect } from 'react';
import {
  Card,
  CardBody,
  CardHeader,
  Button,
  Input,
  Select,
  SelectItem,
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Chip,
  Avatar,
  Badge,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
  Tabs,
  Tab,
  Progress,
  Tooltip
} from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';

interface Lead {
  id: number;
  name: string;
  company: string;
  email: string;
  phone: string;
  status: 'new' | 'contacted' | 'qualified' | 'proposal' | 'negotiation' | 'won' | 'lost';
  source: string;
  score: number;
  value: number;
  owner: string;
  avatar: string;
  lastActivity: string;
  tags: string[];
  notes: string;
}

const statusColors = {
  new: 'default',
  contacted: 'primary',
  qualified: 'secondary',
  proposal: 'warning',
  negotiation: 'purple',
  won: 'success',
  lost: 'danger'
};

const statusLabels = {
  new: 'New',
  contacted: 'Contacted',
  qualified: 'Qualified',
  proposal: 'Proposal',
  negotiation: 'Negotiation',
  won: 'Won',
  lost: 'Lost'
};

export const LeadsPage: React.FC = () => {
  const [leads, setLeads] = useState<Lead[]>([
    {
      id: 1,
      name: 'John Smith',
      company: 'TechCorp Inc.',
      email: 'john@techcorp.com',
      phone: '+1 (555) 123-4567',
      status: 'qualified',
      source: 'Website',
      score: 85,
      value: 50000,
      owner: 'Sarah Johnson',
      avatar: 'https://img.heroui.com/avatars/avatar-1.png',
      lastActivity: '2 hours ago',
      tags: ['Enterprise', 'High Priority'],
      notes: 'Interested in our premium package. Follow up next week.'
    },
    {
      id: 2,
      name: 'Emily Davis',
      company: 'StartupXYZ',
      email: 'emily@startupxyz.com',
      phone: '+1 (555) 987-6543',
      status: 'contacted',
      source: 'LinkedIn',
      score: 72,
      value: 25000,
      owner: 'Mike Chen',
      avatar: 'https://img.heroui.com/avatars/avatar-2.png',
      lastActivity: '1 day ago',
      tags: ['Startup', 'Demo Scheduled'],
      notes: 'Demo scheduled for Friday. Send preparation materials.'
    },
    {
      id: 3,
      name: 'Robert Wilson',
      company: 'Global Solutions',
      email: 'robert@globalsolutions.com',
      phone: '+1 (555) 456-7890',
      status: 'proposal',
      source: 'Referral',
      score: 91,
      value: 75000,
      owner: 'Sarah Johnson',
      avatar: 'https://img.heroui.com/avatars/avatar-3.png',
      lastActivity: '3 hours ago',
      tags: ['Enterprise', 'Hot Lead'],
      notes: 'Proposal sent. Awaiting feedback. Very interested in customization.'
    },
    {
      id: 4,
      name: 'Lisa Brown',
      company: 'Innovate Ltd',
      email: 'lisa@innovate.com',
      phone: '+1 (555) 321-0987',
      status: 'new',
      source: 'Trade Show',
      score: 45,
      value: 15000,
      owner: 'Mike Chen',
      avatar: 'https://img.heroui.com/avatars/avatar-4.png',
      lastActivity: '5 days ago',
      tags: ['SMB', 'Cold'],
      notes: 'Initial contact at booth. Need to follow up.'
    },
    {
      id: 5,
      name: 'David Lee',
      company: 'Future Tech',
      email: 'david@futuretech.com',
      phone: '+1 (555) 654-3210',
      status: 'won',
      source: 'Website',
      score: 95,
      value: 60000,
      owner: 'Sarah Johnson',
      avatar: 'https://img.heroui.com/avatars/avatar-5.png',
      lastActivity: '1 week ago',
      tags: ['Enterprise', 'Closed Won'],
      notes: 'Deal closed successfully. Contract signed and onboarding initiated.'
    }
  ]);

  const [filteredLeads, setFilteredLeads] = useState<Lead[]>(leads);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('score');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const { isOpen, onOpen, onClose } = useDisclosure();

  // Filter and sort leads
  useEffect(() => {
    let filtered = leads.filter(lead => {
      const matchesSearch = lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           lead.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           lead.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
      return matchesSearch && matchesStatus;
    });

    // Sort leads
    filtered.sort((a, b) => {
      let aValue: any = a[sortBy as keyof Lead];
      let bValue: any = b[sortBy as keyof Lead];

      if (sortBy === 'value') {
        aValue = a.value;
        bValue = b.value;
      }

      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredLeads(filtered);
  }, [leads, searchTerm, statusFilter, sortBy, sortOrder]);

  const handleViewLead = (lead: Lead) => {
    setSelectedLead(lead);
    onOpen();
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'success';
    if (score >= 60) return 'warning';
    return 'danger';
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getLeadStats = () => {
    const total = leads.length;
    const qualified = leads.filter(l => l.status === 'qualified').length;
    const won = leads.filter(l => l.status === 'won').length;
    const totalValue = leads.reduce((sum, lead) => sum + lead.value, 0);
    const avgScore = Math.round(leads.reduce((sum, lead) => sum + lead.score, 0) / total);

    return { total, qualified, won, totalValue, avgScore };
  };

  const stats = getLeadStats();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Leads Management</h1>
          <p className="text-default-500">Track and nurture your sales leads</p>
        </div>
        <div className="flex gap-3">
          <Button variant="flat" startContent={<Icon icon="lucide:download" />}>
            Export
          </Button>
          <Button variant="flat" startContent={<Icon icon="lucide:upload" />}>
            Import
          </Button>
          <Button color="primary" startContent={<Icon icon="lucide:plus" />}>
            Add Lead
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="border border-default-100">
          <CardBody className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-default-500 text-sm">Total Leads</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
              <div className="p-3 rounded-full bg-primary-100">
                <Icon icon="lucide:users" className="text-primary-500 text-xl" />
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="border border-default-100">
          <CardBody className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-default-500 text-sm">Qualified</p>
                <p className="text-2xl font-bold">{stats.qualified}</p>
              </div>
              <div className="p-3 rounded-full bg-secondary-100">
                <Icon icon="lucide:check-circle" className="text-secondary-500 text-xl" />
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="border border-default-100">
          <CardBody className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-default-500 text-sm">Won Deals</p>
                <p className="text-2xl font-bold">{stats.won}</p>
              </div>
              <div className="p-3 rounded-full bg-success-100">
                <Icon icon="lucide:trophy" className="text-success-500 text-xl" />
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="border border-default-100">
          <CardBody className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-default-500 text-sm">Total Value</p>
                <p className="text-2xl font-bold">{formatCurrency(stats.totalValue)}</p>
              </div>
              <div className="p-3 rounded-full bg-warning-100">
                <Icon icon="lucide:dollar-sign" className="text-warning-500 text-xl" />
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="border border-default-100">
          <CardBody className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-default-500 text-sm">Avg Score</p>
                <p className="text-2xl font-bold">{stats.avgScore}</p>
              </div>
              <div className="p-3 rounded-full bg-purple-100">
                <Icon icon="lucide:target" className="text-purple-500 text-xl" />
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card className="border border-default-100">
        <CardBody className="p-6">
          <div className="flex flex-col lg:flex-row gap-4 items-center">
            <div className="flex-1">
              <Input
                placeholder="Search leads by name, company, or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                startContent={<Icon icon="lucide:search" className="text-default-400" />}
                className="max-w-md"
              />
            </div>

            <div className="flex gap-3 items-center">
              <Select
                placeholder="Filter by status"
                selectedKeys={[statusFilter]}
                onSelectionChange={(keys) => setStatusFilter(Array.from(keys)[0] as string)}
                className="min-w-[150px]"
              >
                <SelectItem key="all">All Status</SelectItem>
                <SelectItem key="new">New</SelectItem>
                <SelectItem key="contacted">Contacted</SelectItem>
                <SelectItem key="qualified">Qualified</SelectItem>
                <SelectItem key="proposal">Proposal</SelectItem>
                <SelectItem key="negotiation">Negotiation</SelectItem>
                <SelectItem key="won">Won</SelectItem>
                <SelectItem key="lost">Lost</SelectItem>
              </Select>

              <Select
                placeholder="Sort by"
                selectedKeys={[sortBy]}
                onSelectionChange={(keys) => setSortBy(Array.from(keys)[0] as string)}
                className="min-w-[120px]"
              >
                <SelectItem key="score">Score</SelectItem>
                <SelectItem key="value">Value</SelectItem>
                <SelectItem key="name">Name</SelectItem>
                <SelectItem key="company">Company</SelectItem>
                <SelectItem key="lastActivity">Last Activity</SelectItem>
              </Select>

              <Button
                variant="flat"
                isIconOnly
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              >
                <Icon icon={sortOrder === 'asc' ? 'lucide:arrow-up' : 'lucide:arrow-down'} />
              </Button>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Leads Table */}
      <Card className="border border-default-100">
        <CardHeader>
          <h3 className="text-lg font-semibold">Leads ({filteredLeads.length})</h3>
        </CardHeader>
        <CardBody>
          <Table aria-label="Leads table">
            <TableHeader>
              <TableColumn>Lead</TableColumn>
              <TableColumn>Company</TableColumn>
              <TableColumn>Status</TableColumn>
              <TableColumn>Score</TableColumn>
              <TableColumn>Value</TableColumn>
              <TableColumn>Owner</TableColumn>
              <TableColumn>Last Activity</TableColumn>
              <TableColumn>Actions</TableColumn>
            </TableHeader>
            <TableBody>
              {filteredLeads.map((lead) => (
                <TableRow key={lead.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar src={lead.avatar} size="sm" />
                      <div>
                        <p className="font-medium">{lead.name}</p>
                        <p className="text-sm text-default-500">{lead.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{lead.company}</p>
                      <div className="flex gap-1 mt-1">
                        {lead.tags.slice(0, 2).map((tag, index) => (
                          <Chip key={index} size="sm" variant="flat" className="text-xs">
                            {tag}
                          </Chip>
                        ))}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Chip
                      color={statusColors[lead.status]}
                      variant="flat"
                      size="sm"
                    >
                      {statusLabels[lead.status]}
                    </Chip>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{lead.score}</span>
                      <Progress
                        value={lead.score}
                        color={getScoreColor(lead.score)}
                        size="sm"
                        className="w-16"
                      />
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="font-medium">{formatCurrency(lead.value)}</span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar src={`https://img.heroui.com/avatars/avatar-${(lead.id % 5) + 1}.png`} size="sm" />
                      <span className="text-sm">{lead.owner}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-default-500">{lead.lastActivity}</span>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Tooltip content="View Details">
                        <Button
                          variant="flat"
                          size="sm"
                          isIconOnly
                          onClick={() => handleViewLead(lead)}
                        >
                          <Icon icon="lucide:eye" />
                        </Button>
                      </Tooltip>
                      <Tooltip content="Edit">
                        <Button variant="flat" size="sm" isIconOnly>
                          <Icon icon="lucide:edit" />
                        </Button>
                      </Tooltip>
                      <Tooltip content="Convert to Deal">
                        <Button variant="flat" size="sm" isIconOnly>
                          <Icon icon="lucide:arrow-right" />
                        </Button>
                      </Tooltip>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardBody>
      </Card>

      {/* Lead Detail Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="2xl">
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex items-center gap-3">
                <Avatar src={selectedLead?.avatar} size="lg" />
                <div>
                  <h3 className="text-xl font-bold">{selectedLead?.name}</h3>
                  <p className="text-default-500">{selectedLead?.company}</p>
                </div>
              </ModalHeader>
              <ModalBody>
                {selectedLead && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div>
                          <label className="text-sm font-medium text-default-700">Email</label>
                          <p className="text-sm">{selectedLead.email}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-default-700">Phone</label>
                          <p className="text-sm">{selectedLead.phone}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-default-700">Source</label>
                          <p className="text-sm">{selectedLead.source}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-default-700">Owner</label>
                          <p className="text-sm">{selectedLead.owner}</p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <label className="text-sm font-medium text-default-700">Status</label>
                          <div className="mt-1">
                            <Chip
                              color={statusColors[selectedLead.status]}
                              variant="flat"
                            >
                              {statusLabels[selectedLead.status]}
                            </Chip>
                          </div>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-default-700">Lead Score</label>
                          <div className="mt-1">
                            <div className="flex items-center gap-2">
                              <span className="font-medium">{selectedLead.score}/100</span>
                              <Progress
                                value={selectedLead.score}
                                color={getScoreColor(selectedLead.score)}
                                size="sm"
                                className="flex-1"
                              />
                            </div>
                          </div>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-default-700">Value</label>
                          <p className="text-lg font-bold text-success">{formatCurrency(selectedLead.value)}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-default-700">Last Activity</label>
                          <p className="text-sm">{selectedLead.lastActivity}</p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-default-700">Tags</label>
                      <div className="flex gap-2 mt-2">
                        {selectedLead.tags.map((tag, index) => (
                          <Chip key={index} size="sm" variant="flat">
                            {tag}
                          </Chip>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-default-700">Notes</label>
                      <p className="text-sm mt-1 p-3 bg-default-50 rounded-lg">{selectedLead.notes}</p>
                    </div>
                  </div>
                )}
              </ModalBody>
              <ModalFooter>
                <Button variant="flat" onPress={onClose}>
                  Close
                </Button>
                <Button color="primary" onPress={onClose}>
                  Edit Lead
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
};
