import { Eye as EyeIcon, Filter as FunnelIcon } from 'lucide-react';
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Pagination,
  Tooltip,
  Chip,
} from '@heroui/react';
import { format } from 'date-fns';
import React, { Key } from 'react';

import EmptyLogs from '@/components/base/empty-logs';
import { Button } from '@/components/ui/button';
import Loader from '@/components/ui/loader';
import usePaymentsStore from '@/context/payment-store';
import { useDebounce } from '@/hooks/use-debounce';
import {
  SERVICE_PROVIDER_COLOR_MAP,
  TRANSACTION_STATUS_COLOR_MAP,
} from '@/lib/constants';
import { Columns, ColumnType } from '@/lib/table-columns';
import { cn } from '@/lib/utils';

import { SingleSelectionDropdown } from '../ui/dropdown-button';
import Search from '../ui/search';
import { DateRangePickerField } from '@/components/ui/date-select-field';
import { Pagination as TPagination } from '@/types';
import Link from 'next/link';

const STATUSES = [
  {
    name: 'Successful',
    uid: 'successful',
  },
  {
    name: 'Failed',
    uid: 'failed',
  },
  {
    name: 'Pending',
    uid: 'pending',
  },
  {
    name: 'Submitted',
    uid: 'submitted',
  },
];

type CustomTableProps = {
  columns: Columns;
  rows: any;
  selectedKeys?: any;
  setSelectedKeys?: any;
  limitPerRow?: any;
  selectionBehavior?: any;
  isLoading?: any;
  removeWrapper?: any;
  onRowAction?: any;
  emptyCellValue?: any;
  emptyDescriptionText?: any;
  emptyTitleText?: any;
  classNames?: any;
  permissions?: any;
  searchKeys?: any;
  useRowDataAsKey?: any;
  pagination?: TPagination;
  handlePageChange?: (page: number) => void;
  rowKey?: any;
  actionHandler?: {
    enabled: boolean;
    buttonText: string;
    IconLeft?: any;
    onAction?: () => Promise<void>;
    href?: string;
  };
  filters?: {
    dateFormat?: 'dd-MMM-yyyy hh:mm:ss a' | 'dd-MM-yyyy' | 'dd/MM/yyyy';
    status?: {
      enabled: boolean;
      options?: any;
    };
    columns?: {
      enabled: boolean;
      options?: any;
    };
    dateRange?: {
      enabled: boolean;
      dateField?: string;
      onDateRangeChange?: (dateRange: {
        start_date: string;
        end_date: string;
      }) => void;
    };
  };
};

export default function CustomTable({
  columns,
  rows,
  selectedKeys,
  setSelectedKeys,
  limitPerRow,
  selectionBehavior,
  isLoading,
  removeWrapper,
  onRowAction = () => {},
  emptyCellValue = 'N/A',
  emptyDescriptionText,
  emptyTitleText,
  classNames,
  permissions = {},
  searchKeys = [],
  useRowDataAsKey = false,
  rowKey,
  pagination,
  handlePageChange,
  actionHandler,
  filters = {
    dateFormat: 'dd-MMM-yyyy hh:mm:ss a',
    status: {
      enabled: false,
      options: [],
    },
    columns: {
      enabled: true,
      options: [],
    },
    dateRange: {
      enabled: false,
      dateField: 'created_at',
    },
  },
}: CustomTableProps) {
  const { setSelectedBatch, setOpenBatchDetailsModal } = usePaymentsStore();
  const [rowsPerPage, setRowsPerPage] = React.useState(limitPerRow || 10);
  const [page, setPage] = React.useState(1);

  // Sync rowsPerPage with pagination limit when it changes
  React.useEffect(() => {
    if (pagination?.limit && pagination.limit !== rowsPerPage) {
      setRowsPerPage(pagination.limit);
    }
  }, [pagination?.limit, rowsPerPage]);

  // DEFINE FILTERABLE COLUMNS
  const INITIAL_VISIBLE_COLUMNS = columns.map(
    (column: ColumnType) => column?.uid,
  );
  const [visibleColumns, setVisibleColumns] = React.useState<
    Set<string> | 'all'
  >(new Set(INITIAL_VISIBLE_COLUMNS));

  const [filterValue, setFilterValue] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState('all');
  const debouncedSearchQuery = useDebounce(filterValue, 500);

  // DATE RANGE FILTER STATE
  const [dateRange, setDateRange] = React.useState({
    start_date: '',
    end_date: '',
    range: '',
  });

  // console.log('rows-pagination', pagination);

  // HANDLE DATE RANGE CHANGE
  const handleDateRangeChange = React.useCallback(
    (newDateRange: any) => {
      setDateRange(newDateRange);
      if (
        filters?.dateRange?.onDateRangeChange &&
        newDateRange.start_date &&
        newDateRange.end_date
      ) {
        filters.dateRange.onDateRangeChange({
          start_date: newDateRange.start_date,
          end_date: newDateRange.end_date,
        });
      }
      setPage(1); // Reset to first page when filtering
    },
    [filters],
  );

  // HANDLE EXPLICIT SEARCH
  const onSearchChange = React.useCallback((value: string) => {
    if (value) {
      setFilterValue(value);
      setPage(1);
    } else {
      setFilterValue('');
    }
  }, []);

  const [sortDescriptor, setSortDescriptor] = React.useState({
    column: '',
    direction: '',
  });

  const pages =
    pagination?.total_pages || Math.ceil(rows?.length / rowsPerPage);

  const hasSearchFilter = Boolean(debouncedSearchQuery);

  const headerColumns = React.useMemo(() => {
    if (visibleColumns === 'all') return columns;

    return columns.filter((column) =>
      Array.from(visibleColumns).includes(column.uid),
    );
  }, [visibleColumns]);

  // GETS ROWS ARRAY AND APPLIES FILTERS AND RETURNS A FILTERED ARRAY
  const filteredItems = React.useMemo(() => {
    let filteredRows = [...rows];

    const STATUS_FILTERS =
      filters?.status?.enabled && filters.status.options
        ? filters?.status.options
        : STATUSES;

    if (hasSearchFilter) {
      filteredRows = filteredRows.filter((row) =>
        searchKeys.some((key: string) =>
          row?.[key]
            ?.toString()
            .toLowerCase()
            .includes(debouncedSearchQuery.toLowerCase()),
        ),
      );
    }

    if (
      statusFilter !== 'all' &&
      Array.from(statusFilter).length !== STATUS_FILTERS.length
    ) {
      const selectedFilters = Array.from(statusFilter);

      filteredRows = filteredRows.filter((row) =>
        selectedFilters.includes(row?.status),
      );
    }

    return filteredRows;
  }, [rows, debouncedSearchQuery, statusFilter, hasSearchFilter]);

  // For server-side pagination, return all filtered items
  // Client-side pagination is handled by the server
  const items = React.useMemo(() => {
    // If using server-side pagination (handlePageChange provided), don't slice here
    if (handlePageChange && pagination) {
      return filteredItems; // Server handles pagination
    }
    
    // Client-side pagination fallback
    const start = (page - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    return filteredItems.slice(start, end);
  }, [page, filteredItems, rowsPerPage, handlePageChange, pagination]);

  const sortedItems = React.useMemo(() => {
    // If no sort descriptor is set, return items as-is (no sorting)
    if (!sortDescriptor.column || !sortDescriptor.direction) {
      return items;
    }

    return [...items].sort((a, b) => {
      const sortColumn = sortDescriptor.column || 'created_at';
      const first = a[sortColumn];
      const second = b[sortColumn];
      const cmp = first < second ? -1 : first > second ? 1 : 0;

      return sortDescriptor.direction === 'descending' ? -cmp : cmp;
    });
  }, [sortDescriptor, items, page]);

  const renderCell = React.useCallback((row: any, columnKey: Key | string) => {
    const cellValue = row[String(columnKey)];

    switch (columnKey) {
      case 'name':
        return (
          <span className={cn('text-nowrap font-medium capitalize')}>
            {cellValue}
          </span>
        );

      case 'created_at':
        return (
          <span className={cn('text-nowrap capitalize')}>
            {format(cellValue, filters.dateFormat || 'dd-MMM-yyyy hh:mm:ss a')}
          </span>
        );

      case 'status':
        return (
          <Tooltip
            content={row?.remarks || 'No additional remarks'}
            placement="top"
            color="default"
          >
            <Chip
              className={cn(
                'h-max min-h-max cursor-pointer rounded-lg bg-gradient-to-tr px-4 py-1 font-medium capitalize text-white',
                TRANSACTION_STATUS_COLOR_MAP[
                  row.status as keyof typeof TRANSACTION_STATUS_COLOR_MAP
                ],
              )}
              size="sm"
              variant="light"
            >
              {typeof cellValue === 'string'
                ? cellValue.replace('_', ' ')
                : cellValue}
            </Chip>
          </Tooltip>
        );

      case 'service_provider':
        return (
          <Tooltip
            closeDelay={500}
            color="default"
            content={
              row?.mno_status_description ||
              row?.status_description ||
              'No description'
            }
            delay={500}
            placement="right"
            showArrow={true}
          >
            <Chip
              className={cn(
                'mx-auto self-center capitalize',
                SERVICE_PROVIDER_COLOR_MAP[
                  row?.service_provider?.toLowerCase() as keyof typeof SERVICE_PROVIDER_COLOR_MAP
                ],
              )}
              classNames={{
                content: 'font-semibold',
              }}
              color="primary"
              variant="flat"
            >
              {cellValue}
            </Chip>
          </Tooltip>
        );

      case 'link':
        return (
          <Button
            isIconOnly
            className={'max-w-fit p-2'}
            variant="light"
            onPress={() => {
              setSelectedBatch(row);
              setOpenBatchDetailsModal(true);
            }}
          >
            <EyeIcon className="h-6 w-5" />
          </Button>
        );

      default:
        return cellValue || emptyCellValue || 'N/A';
    }
  }, []);

  const onRowsPerPageChange = React.useCallback((e: any) => {
    setRowsPerPage(Number(e.target.value));
    setPage(pagination?.page || 1);
    handlePageChange?.(pagination?.page || 1);
  }, []);

  const onNextPage = React.useCallback(() => {
    const nextPage = page + 1;
    if (nextPage <= (pagination?.total_pages || 1)) {
      setPage(nextPage);
      handlePageChange?.(nextPage); // MUTATE LOCAL STATE TO TRIGGER REFETCH
    }
  }, [page, pagination?.total_pages, handlePageChange]);

  const onPreviousPage = React.useCallback(() => {
    const prevPage = page - 1;
    if (prevPage >= 1) {
      setPage(prevPage);
      handlePageChange?.(prevPage); // MUTATE LOCAL STATE TO TRIGGER REFETCH
    }
  }, [page, handlePageChange]);

  const loadingContent = React.useMemo(() => {
    return (
      <div className="-mt-8 flex flex-1 items-center rounded-lg">
        <Loader
          classNames={{ wrapper: 'bg-foreground-200/50 rounded-xl h-full' }}
          size={100}
        />
      </div>
    );
  }, [isLoading]);

  const topContent = React.useMemo(() => {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 justify-between items-end">
        <Search
          placeholder="Search..."
          value={filterValue}
          onChange={(v) => onSearchChange(v)}
          className="max-w-lg "
        />

        <div className="flex gap-3 items-end justify-end">
          {/* Date Range Filter */}
          {filters?.dateRange?.enabled && (
            <DateRangePickerField
              dateRange={dateRange}
              setDateRange={handleDateRangeChange}
              label="Date Range Filter"
              // description="Filter by date range"
              className="max-w-sm"
            />
          )}
          {filters?.status?.enabled && (
            <SingleSelectionDropdown
              buttonVariant="flat"
              className={'min-w-[200px]'}
              closeOnSelect={false}
              disallowEmptySelection={true}
              dropdownItems={STATUSES}
              name={'Status'}
              selectedKeys={statusFilter}
              selectionMode="multiple"
              startContent={<FunnelIcon className="h-5 w-5" />}
              onSelectionChange={setStatusFilter}
            />
          )}
          {filters?.columns && (
            <SingleSelectionDropdown
              buttonVariant="flat"
              className={'min-w-[160px] w-full'}
              closeOnSelect={false}
              disallowEmptySelection={true}
              dropdownItems={columns}
              name={'Columns'}
              selectedKeys={visibleColumns}
              selectionMode="multiple"
              setSelectedKeys={setSelectedKeys}
              onSelectionChange={setVisibleColumns}
            />
          )}

          {(permissions?.create ||
            permissions?.edit ||
            permissions?.can_initiate) &&
            actionHandler?.enabled && (
              <Button
                as={
                  actionHandler && !actionHandler?.onAction ? undefined : Link
                }
                href={actionHandler?.href ? actionHandler.href : ''}
                variant="solid"
                size="md"
                color="primary"
                onPress={actionHandler?.onAction}
                startContent={actionHandler?.IconLeft}
              >
                {actionHandler.buttonText}
              </Button>
            )}
        </div>
      </div>
    );
  }, [
    filterValue,
    statusFilter,
    visibleColumns,
    dateRange,
    handleDateRangeChange,
    onRowsPerPageChange,
    rows.length,
    onSearchChange,
    hasSearchFilter,
    filters?.dateRange?.enabled,
  ]);

  const bottomContent = React.useMemo(() => {
    return (
      <div className="flex w-full mt-2 items-center justify-between">
        <span className="text-small text-foreground-400">
          Total:{' '}
          {hasSearchFilter ? filteredItems.length : pagination?.total || 0}{' '}
          Transactions
        </span>
        <Pagination
          isCompact
          showControls
          showShadow
          color="primary"
          page={pagination?.page || page}
          total={pagination?.total_pages || pages || 1}
          onChange={(page: any) => {
            setPage(page);
            handlePageChange?.(page);
          }}
        />
        <div className="hidden justify-end gap-2 sm:flex">
          <Button
            isDisabled={pages === 1}
            size="sm"
            variant="flat"
            onPress={onPreviousPage}
          >
            Previous
          </Button>
          <Button
            isDisabled={page >= (pagination?.total_pages || 1)}
            size="sm"
            variant="flat"
            onPress={onNextPage}
          >
            Next
          </Button>
        </div>
      </div>
    );
  }, [rows, pages, pagination, page, onNextPage, onPreviousPage]);

  const emptyContent = React.useMemo(() => {
    return (
      <div className="mt-4 flex flex-1 items-center rounded-2xl bg-slate-50 text-sm font-semibold text-slate-600 dark:bg-foreground/5">
        <EmptyLogs
          className={'my-auto mt-16'}
          classNames={{ heading: 'text-sm text-foreground/50 font-medium' }}
          subTitle={
            emptyDescriptionText || 'you have no data to be displayed here.'
          }
          title={emptyTitleText || 'No data to display.'}
        />
      </div>
    );
  }, [rows]);

  return (
    <>
      <Table
        isHeaderSticky
        isStriped
        aria-label="Example table with custom cells"
        classNames={{
          table: cn(
            'align-top items-start justify-start max-h-600',
            {
              'min-h-[400px]': isLoading || !rows,
            },
            classNames?.table,
          ),
          wrapper: cn('max-h-[600px] overflow-hidden', classNames?.wrapper),
          base: cn('overflow-x-auto overflow-y-auto flex-1 py-5 ', {
            'min-h-max': pages <= 1,
          }),
          tr: 'min-h-12',
          td: 'py-1',
        }}
        // classNames={}
        // showSelectionCheckboxes
        // selectionMode="multiple"
        // bottomContent={bottomContent}
        className="max-h-[600px] "
        removeWrapper={removeWrapper}
        selectedKeys={selectedKeys}
        selectionBehavior={selectionBehavior}
        selectionMode="single"
        sortDescriptor={sortDescriptor as any}
        topContent={topContent}
        onRowAction={(key) => onRowAction(key)}
        onSelectionChange={setSelectedKeys}
        onSortChange={setSortDescriptor as any}
      >
        <TableHeader className="fixed" columns={headerColumns}>
          {(column) => (
            <TableColumn
              key={column.uid}
              align={column.uid === 'status' ? 'center' : 'start'}
              allowsSorting={column.sortable}
            >
              {column.name}
            </TableColumn>
          )}
        </TableHeader>
        <TableBody
          // align={"top" as any}
          emptyContent={emptyContent}
          isLoading={isLoading}
          items={sortedItems}
          loadingContent={loadingContent}
        >
          {(item) => (
            <TableRow
              key={
                useRowDataAsKey
                  ? item
                  : rowKey
                    ? item?.[rowKey]
                    : item?.transactionID || item?.ID
              }
              // align="top"
            >
              {(columnKey) => (
                <TableCell>{renderCell(item, columnKey)}</TableCell>
              )}
            </TableRow>
          )}
        </TableBody>
      </Table>
      {/* RENDER BOTTOM PAGINATION */}
      {bottomContent}
    </>
  );
}
