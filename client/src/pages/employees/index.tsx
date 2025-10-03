import React from 'react';
import { 
  Button, 
  Card, 
  CardHeader, 
  CardBody, 
  Table, 
  TableHeader, 
  TableColumn, 
  TableBody, 
  TableRow, 
  TableCell,
  Chip,
  Pagination,
  Input,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem
} from '@heroui/react';
import { Icon } from '@iconify/react';

export const EmployeesPage: React.FC = () => {
  const [page, setPage] = React.useState(1);
  const [searchQuery, setSearchQuery] = React.useState('');
  const rowsPerPage = 10;
  
  // Mock data - in a real app, this would come from an API
  const employees = [
    { id: 1, name: 'John Doe', employeeId: 'EMP001', department: 'Engineering', title: 'Senior Developer', hireDate: '2020-05-12', status: 'Active' },
    { id: 2, name: 'Jane Smith', employeeId: 'EMP002', department: 'Marketing', title: 'Marketing Manager', hireDate: '2019-10-24', status: 'Active' },
    { id: 3, name: 'Robert Johnson', employeeId: 'EMP003', department: 'Sales', title: 'Sales Representative', hireDate: '2021-02-15', status: 'Active' },
    { id: 4, name: 'Emily Davis', employeeId: 'EMP004', department: 'HR', title: 'HR Specialist', hireDate: '2018-07-30', status: 'Active' },
    { id: 5, name: 'Michael Brown', employeeId: 'EMP005', department: 'Engineering', title: 'Frontend Developer', hireDate: '2022-01-10', status: 'Active' },
    { id: 6, name: 'Sarah Wilson', employeeId: 'EMP006', department: 'Finance', title: 'Financial Analyst', hireDate: '2020-11-05', status: 'Inactive' },
    { id: 7, name: 'David Lee', employeeId: 'EMP007', department: 'Operations', title: 'Operations Manager', hireDate: '2019-03-18', status: 'Active' },
    { id: 8, name: 'Lisa Taylor', employeeId: 'EMP008', department: 'Engineering', title: 'QA Engineer', hireDate: '2021-06-22', status: 'Active' },
    { id: 9, name: 'James Anderson', employeeId: 'EMP009', department: 'Sales', title: 'Sales Director', hireDate: '2017-09-14', status: 'Active' },
    { id: 10, name: 'Jennifer Martin', employeeId: 'EMP010', department: 'Marketing', title: 'Content Specialist', hireDate: '2022-03-07', status: 'Active' },
    { id: 11, name: 'Thomas White', employeeId: 'EMP011', department: 'Engineering', title: 'Backend Developer', hireDate: '2020-08-19', status: 'Active' },
    { id: 12, name: 'Patricia Harris', employeeId: 'EMP012', department: 'HR', title: 'Recruitment Specialist', hireDate: '2021-04-30', status: 'Inactive' },
  ];
  
  // Filter employees based on search query
  const filteredEmployees = employees.filter(employee => 
    employee.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    employee.employeeId.toLowerCase().includes(searchQuery.toLowerCase()) ||
    employee.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
    employee.title.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  // Pagination
  const pages = Math.ceil(filteredEmployees.length / rowsPerPage);
  const items = React.useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    return filteredEmployees.slice(start, end);
  }, [page, filteredEmployees, rowsPerPage]);
  
  const renderCell = React.useCallback((employee: any, columnKey: string) => {
    const cellValue = employee[columnKey];
    
    switch (columnKey) {
      case 'name':
        return (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
              <span className="text-primary-600 font-medium">
                {employee.name.split(' ').map((n: string) => n[0]).join('')}
              </span>
            </div>
            <div>
              <p className="font-medium">{employee.name}</p>
              <p className="text-default-400 text-xs">{employee.employeeId}</p>
            </div>
          </div>
        );
      case 'department':
        return (
          <div>
            <p>{employee.department}</p>
            <p className="text-default-400 text-xs">{employee.title}</p>
          </div>
        );
      case 'hireDate':
        return (
          <div>
            {new Date(employee.hireDate).toLocaleDateString()}
          </div>
        );
      case 'status':
        return (
          <Chip 
            color={employee.status === 'Active' ? 'success' : 'danger'}
            variant="flat"
            size="sm"
          >
            {employee.status}
          </Chip>
        );
      case 'actions':
        return (
          <div className="flex justify-end">
            <Dropdown>
              <DropdownTrigger>
                <Button isIconOnly size="sm" variant="light">
                  <Icon icon="lucide:more-vertical" className="text-default-500" />
                </Button>
              </DropdownTrigger>
              <DropdownMenu aria-label="Employee Actions">
                <DropdownItem startContent={<Icon icon="lucide:eye" />}>
                  View Details
                </DropdownItem>
                <DropdownItem startContent={<Icon icon="lucide:edit" />}>
                  Edit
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
        );
      default:
        return cellValue;
    }
  }, []);
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Employees</h1>
          <p className="text-default-500">Manage your organization's employees</p>
        </div>
        <Button color="primary" startContent={<Icon icon="lucide:plus" />}>
          Add Employee
        </Button>
      </div>
      
      <Card className="border border-default-100">
        <CardHeader className="flex justify-between items-center">
          <Input
            placeholder="Search employees..."
            value={searchQuery}
            onValueChange={setSearchQuery}
            startContent={<Icon icon="lucide:search" className="text-default-400" />}
            className="max-w-xs"
          />
          <div className="flex gap-3">
            <Button variant="flat" startContent={<Icon icon="lucide:filter" />}>
              Filter
            </Button>
            <Button variant="flat" startContent={<Icon icon="lucide:download" />}>
              Export
            </Button>
          </div>
        </CardHeader>
        <CardBody>
          <Table 
            aria-label="Employees table"
            bottomContent={
              <div className="flex justify-center">
                <Pagination
                  total={pages}
                  color="primary"
                  page={page}
                  onChange={setPage}
                />
              </div>
            }
            removeWrapper
          >
            <TableHeader>
              <TableColumn key="name">EMPLOYEE</TableColumn>
              <TableColumn key="department">DEPARTMENT</TableColumn>
              <TableColumn key="hireDate">HIRE DATE</TableColumn>
              <TableColumn key="status">STATUS</TableColumn>
              <TableColumn key="actions" className="text-right">ACTIONS</TableColumn>
            </TableHeader>
            <TableBody items={items}>
              {(item) => (
                <TableRow key={item.id}>
                  {(columnKey) => (
                    <TableCell>{renderCell(item, columnKey.toString())}</TableCell>
                  )}
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardBody>
      </Card>
    </div>
  );
};
