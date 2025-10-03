import React from 'react';
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Pagination,
  Input,
  Button,
  Spinner,
  Select,
  SelectItem,
} from '@heroui/react';
import { Icon } from '@iconify/react';

interface DataTableProps<T> {
  data: T[];
  columns: {
    key: string;
    label: string;
    render?: (item: T) => React.ReactNode;
  }[];
  isLoading?: boolean;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onSearch?: (query: string) => void;
  searchQuery?: string;
  onSort?: (key: string, direction: 'asc' | 'desc') => void;
  sortKey?: string;
  sortDirection?: 'asc' | 'desc';
  onRowClick?: (item: T) => void;
  actions?: (item: T) => React.ReactNode;
  emptyContent?: React.ReactNode;
}

export function DataTable<T extends { id: string }>({
  data,
  columns,
  isLoading = false,
  page,
  totalPages,
  onPageChange,
  onSearch,
  searchQuery = '',
  onSort,
  sortKey,
  sortDirection,
  onRowClick,
  actions,
  emptyContent,
}: DataTableProps<T>) {
  const [searchValue, setSearchValue] = React.useState(searchQuery);
  const [pageSize, setPageSize] = React.useState(10);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchValue(value);
    onSearch?.(value);
  };

  const handleSort = (key: string) => {
    if (!onSort) return;
    
    if (sortKey === key) {
      onSort(key, sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      onSort(key, 'asc');
    }
  };

  const getSortIcon = (key: string) => {
    if (sortKey !== key) return <Icon icon="lucide:chevrons-up-down" className="text-default-400" />;
    return sortDirection === 'asc' 
      ? <Icon icon="lucide:chevron-up" className="text-primary" />
      : <Icon icon="lucide:chevron-down" className="text-primary" />;
  };

  const renderEmptyContent = () => {
    if (emptyContent) return emptyContent;
    
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <Icon icon="lucide:database" className="w-12 h-12 text-default-300 mb-4" />
        <p className="text-default-500">No data available</p>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between gap-3">
        {onSearch && (
          <div className="w-full sm:max-w-xs">
            <Input
              placeholder="Search..."
              value={searchValue}
              onChange={handleSearch}
              startContent={<Icon icon="lucide:search" className="text-default-400" />}
              clearable
              onClear={() => onSearch?.('')}
            />
          </div>
        )}
        <div className="flex gap-2">
          <Select
            size="sm"
            label="Rows"
            className="w-20"
            selectedKeys={[pageSize.toString()]}
            onChange={(e) => setPageSize(Number(e.target.value))}
          >
            <SelectItem key="5" value="5">5</SelectItem>
            <SelectItem key="10" value="10">10</SelectItem>
            <SelectItem key="20" value="20">20</SelectItem>
            <SelectItem key="50" value="50">50</SelectItem>
          </Select>
          <Button
            size="sm"
            variant="flat"
            color="primary"
            startContent={<Icon icon="lucide:refresh-cw" />}
            onPress={() => window.location.reload()}
          >
            Refresh
          </Button>
        </div>
      </div>

      <div className="border rounded-medium overflow-hidden">
        <Table
          removeWrapper
          aria-label="Data table"
          isHeaderSticky
          classNames={{
            base: "max-h-[600px]",
            table: "min-h-[400px]",
          }}
        >
          <TableHeader>
            {columns.map((column) => (
              <TableColumn 
                key={column.key}
                onClick={() => onSort && handleSort(column.key)}
                className={onSort ? "cursor-pointer select-none" : ""}
              >
                <div className="flex items-center gap-1">
                  {column.label}
                  {onSort && getSortIcon(column.key)}
                </div>
              </TableColumn>
            ))}
            {actions && <TableColumn>Actions</TableColumn>}
          </TableHeader>
          <TableBody
            isLoading={isLoading}
            loadingContent={<Spinner />}
            emptyContent={renderEmptyContent()}
            items={data}
          >
            {(item) => (
              <TableRow 
                key={item.id}
                className={onRowClick ? "cursor-pointer" : ""}
                onClick={() => onRowClick?.(item)}
              >
                {columns.map((column) => (
                  <TableCell key={`${item.id}-${column.key}`}>
                    {column.render 
                      ? column.render(item)
                      // @ts-ignore - We're accessing a dynamic property
                      : item[column.key]}
                  </TableCell>
                ))}
                {actions && (
                  <TableCell>
                    <div className="flex justify-end">{actions(item)}</div>
                  </TableCell>
                )}
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex justify-center">
        <Pagination
          total={totalPages}
          initialPage={page}
          page={page}
          onChange={onPageChange}
          showControls
        />
      </div>
    </div>
  );
}
