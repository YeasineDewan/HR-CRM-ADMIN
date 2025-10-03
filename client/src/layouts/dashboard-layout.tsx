import React from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Navbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
  Link,
  Button,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Avatar,
  Spinner,
} from '@heroui/react';
import { Icon } from '@iconify/react';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { useLogoutMutation, useGetMeQuery } from '../store/api';
import { CommandPalette } from '../components/command-palette';

export const DashboardLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state: RootState) => state.auth);
  const [logout] = useLogoutMutation();
  const { isLoading } = useGetMeQuery({});
  
  const handleLogout = async () => {
    try {
      await logout().unwrap();
      navigate('/login');
    } catch (error) {
      console.error('Failed to logout', error);
    }
  };

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: 'lucide:home', roles: ['Admin', 'HR', 'Sales', 'Employee'] },
    { path: '/employees', label: 'Employees', icon: 'lucide:users', roles: ['Admin', 'HR'] },
    { path: '/leaves', label: 'Leaves', icon: 'lucide:calendar', roles: ['Admin', 'HR', 'Employee'] },
    { path: '/contacts', label: 'Contacts', icon: 'lucide:contact', roles: ['Admin', 'Sales'] },
    { path: '/leads', label: 'Leads', icon: 'lucide:target', roles: ['Admin', 'Sales'] },
    { path: '/deals', label: 'Deals', icon: 'lucide:briefcase', roles: ['Admin', 'Sales'] },
    { path: '/tasks', label: 'Tasks', icon: 'lucide:check-square', roles: ['Admin', 'HR', 'Sales', 'Employee'] },
    { path: '/notes', label: 'Notes', icon: 'lucide:sticky-note', roles: ['Admin', 'HR', 'Sales', 'Employee'] },
    { path: '/activity', label: 'Activity', icon: 'lucide:activity', roles: ['Admin', 'HR', 'Sales', 'Employee'] },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar isBordered maxWidth="full">
        <NavbarBrand>
          <Link href="/dashboard" className="font-bold text-inherit">
            HR+CRM
          </Link>
        </NavbarBrand>
        
        <NavbarContent justify="center" className="hidden sm:flex">
          <CommandPalette />
        </NavbarContent>
        
        <NavbarContent justify="end">
          <Dropdown placement="bottom-end">
            <DropdownTrigger>
              <Button variant="light" isIconOnly>
                <Icon icon="lucide:bell" className="w-5 h-5" />
              </Button>
            </DropdownTrigger>
            <DropdownMenu aria-label="Notifications">
              <DropdownItem key="no-notifications">
                No new notifications
              </DropdownItem>
            </DropdownMenu>
          </Dropdown>
          
          <Dropdown placement="bottom-end">
            <DropdownTrigger>
              <Avatar
                as="button"
                className="transition-transform"
                name={user?.name || 'User'}
                size="sm"
              />
            </DropdownTrigger>
            <DropdownMenu aria-label="User Actions">
              <DropdownItem key="profile" textValue="Profile">
                <div className="flex flex-col">
                  <span className="font-semibold">{user?.name}</span>
                  <span className="text-default-500 text-xs">{user?.email}</span>
                </div>
              </DropdownItem>
              <DropdownItem key="role" textValue="Role">
                <div className="flex items-center gap-2">
                  <Icon icon="lucide:shield" className="text-default-500" />
                  <span>{user?.role}</span>
                </div>
              </DropdownItem>
              <DropdownItem key="settings" onPress={() => navigate('/settings')}>
                Settings
              </DropdownItem>
              <DropdownItem key="logout" color="danger" onPress={handleLogout}>
                Log Out
              </DropdownItem>
            </DropdownMenu>
          </Dropdown>
        </NavbarContent>
      </Navbar>
      
      <div className="flex flex-1">
        <aside className="w-64 border-r border-divider bg-content1 hidden md:block">
          <nav className="p-4 space-y-1">
            {navItems
              .filter(item => !item.roles || item.roles.includes(user?.role || ''))
              .map(item => (
                <Button
                  key={item.path}
                  variant={isActive(item.path) ? 'flat' : 'light'}
                  color={isActive(item.path) ? 'primary' : 'default'}
                  className="justify-start w-full mb-1"
                  startContent={<Icon icon={item.icon} />}
                  onPress={() => navigate(item.path)}
                >
                  {item.label}
                </Button>
              ))
            }
          </nav>
        </aside>
        
        <main className="flex-1 p-4 bg-background overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
