import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
  CommandShortcut,
} from './ui/command';
import { Icon } from '@iconify/react';

type CommandItem = {
  id: string;
  name: string;
  icon: string;
  shortcut?: string;
  action?: () => void;
  section: 'navigation' | 'actions' | 'settings';
  roles?: string[];
};

export function CommandPalette() {
  const [open, setOpen] = React.useState(false);
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  
  // Define command items
  const commands: CommandItem[] = [
    // Navigation
    { id: 'dashboard', name: 'Dashboard', icon: 'lucide:home', shortcut: 'G D', action: () => navigate('/dashboard'), section: 'navigation', roles: ['Admin', 'HR', 'Sales', 'Employee'] },
    { id: 'employees', name: 'Employees', icon: 'lucide:users', shortcut: 'G E', action: () => navigate('/employees'), section: 'navigation', roles: ['Admin', 'HR'] },
    { id: 'leaves', name: 'Leaves', icon: 'lucide:calendar', shortcut: 'G L', action: () => navigate('/leaves'), section: 'navigation', roles: ['Admin', 'HR', 'Employee'] },
    { id: 'contacts', name: 'Contacts', icon: 'lucide:contact', shortcut: 'G C', action: () => navigate('/contacts'), section: 'navigation', roles: ['Admin', 'Sales'] },
    { id: 'leads', name: 'Leads', icon: 'lucide:target', shortcut: 'G M', action: () => navigate('/leads'), section: 'navigation', roles: ['Admin', 'Sales'] },
    { id: 'deals', name: 'Deals', icon: 'lucide:briefcase', shortcut: 'G D', action: () => navigate('/deals'), section: 'navigation', roles: ['Admin', 'Sales'] },
    { id: 'tasks', name: 'Tasks', icon: 'lucide:check-square', shortcut: 'G T', action: () => navigate('/tasks'), section: 'navigation', roles: ['Admin', 'HR', 'Sales', 'Employee'] },
    { id: 'notes', name: 'Notes', icon: 'lucide:sticky-note', shortcut: 'G N', action: () => navigate('/notes'), section: 'navigation', roles: ['Admin', 'HR', 'Sales', 'Employee'] },
    
    // Actions
    { id: 'new-employee', name: 'New Employee', icon: 'lucide:user-plus', action: () => navigate('/employees/new'), section: 'actions', roles: ['Admin', 'HR'] },
    { id: 'new-contact', name: 'New Contact', icon: 'lucide:user-plus', action: () => navigate('/contacts/new'), section: 'actions', roles: ['Admin', 'Sales'] },
    { id: 'new-lead', name: 'New Lead', icon: 'lucide:plus-circle', action: () => navigate('/leads/new'), section: 'actions', roles: ['Admin', 'Sales'] },
    { id: 'new-deal', name: 'New Deal', icon: 'lucide:plus-circle', action: () => navigate('/deals/new'), section: 'actions', roles: ['Admin', 'Sales'] },
    { id: 'new-task', name: 'New Task', icon: 'lucide:plus-square', action: () => navigate('/tasks/new'), section: 'actions', roles: ['Admin', 'HR', 'Sales', 'Employee'] },
    
    // Settings
    { id: 'settings', name: 'Settings', icon: 'lucide:settings', shortcut: 'G S', action: () => navigate('/settings'), section: 'settings', roles: ['Admin', 'HR', 'Sales', 'Employee'] },
    { id: 'profile', name: 'Profile', icon: 'lucide:user', action: () => navigate('/settings/profile'), section: 'settings', roles: ['Admin', 'HR', 'Sales', 'Employee'] },
  ];
  
  // Filter commands based on user role
  const filteredCommands = commands.filter(command => {
    if (!command.roles) return true;
    return command.roles.includes(user?.role || '');
  });
  
  // Group commands by section
  const navigationCommands = filteredCommands.filter(c => c.section === 'navigation');
  const actionCommands = filteredCommands.filter(c => c.section === 'actions');
  const settingCommands = filteredCommands.filter(c => c.section === 'settings');
  
  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);
  
  const runCommand = React.useCallback((command: () => void) => {
    setOpen(false);
    command();
  }, []);
  
  return (
    <>
      <button
        className="inline-flex items-center rounded-md border border-input bg-background px-3 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground"
        onClick={() => setOpen(true)}
      >
        <Icon icon="lucide:search" className="mr-2 h-4 w-4" />
        <span>Search...</span>
        <kbd className="pointer-events-none ml-auto inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
          <span className="text-xs">⌘</span>K
        </kbd>
      </button>
      
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Type a command or search..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          
          <CommandGroup heading="Navigation">
            {navigationCommands.map((command) => (
              <CommandItem
                key={command.id}
                onSelect={() => runCommand(command.action || (() => {}))}
              >
                <Icon icon={command.icon} className="mr-2 h-4 w-4" />
                <span>{command.name}</span>
                {command.shortcut && (
                  <CommandShortcut>{command.shortcut}</CommandShortcut>
                )}
              </CommandItem>
            ))}
          </CommandGroup>
          
          <CommandSeparator />
          
          <CommandGroup heading="Actions">
            {actionCommands.map((command) => (
              <CommandItem
                key={command.id}
                onSelect={() => runCommand(command.action || (() => {}))}
              >
                <Icon icon={command.icon} className="mr-2 h-4 w-4" />
                <span>{command.name}</span>
                {command.shortcut && (
                  <CommandShortcut>{command.shortcut}</CommandShortcut>
                )}
              </CommandItem>
            ))}
          </CommandGroup>
          
          <CommandSeparator />
          
          <CommandGroup heading="Settings">
            {settingCommands.map((command) => (
              <CommandItem
                key={command.id}
                onSelect={() => runCommand(command.action || (() => {}))}
              >
                <Icon icon={command.icon} className="mr-2 h-4 w-4" />
                <span>{command.name}</span>
                {command.shortcut && (
                  <CommandShortcut>{command.shortcut}</CommandShortcut>
                )}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}
