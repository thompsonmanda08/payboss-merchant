'use client';
import CardHeader from '@/components/base/card-header';
import PrefundsTable from '@/components/tables/prefunds-table';
import { useActivePrefunds } from '@/hooks/use-query-data';
import { Pagination } from '@heroui/react';
import { useState } from 'react';

export default function ActivePockets({
  workspaceID,
}: {
  workspaceID: string;
}) {
  const [pagination, setPagination] = useState({ page: 1, limit: 5 });

  const {
    data: prefundResponse,
    isLoading,
    isFetching,
  } = useActivePrefunds({ workspaceID, pagination });

  const activePrefunds = prefundResponse?.data?.data || [];

  const PAGINATION = {
    ...pagination,
    ...prefundResponse?.data?.pagination,
  };

  return (
    <div>
      <CardHeader
        className={'mb-4'}
        infoText={
          'Every deposit is a prefund pocket and you can use the funds to make payments to your clients or employees'
        }
        title={'Active Wallet Pockets'}
      />

      <PrefundsTable
        emptyDescriptionText={
          'You have no active prefunds available at this moment'
        }
        emptyTitleText={'Unavailable Prefunds'}
        isLoading={isLoading || isFetching}
        removeWrapper={true}
        rows={activePrefunds}
      />

      <div className="flex my-2 items-center justify-between">
        <span className="text-small text-foreground-400">
          Total: {PAGINATION?.total || 0} transactions
        </span>
        <Pagination
          isCompact
          showControls
          showShadow
          color="primary"
          page={PAGINATION?.page}
          total={PAGINATION?.total_pages || 1}
          onChange={(page: any) => {
            setPagination((prev) => ({ ...prev, page }));
          }}
        />
      </div>
    </div>
  );
}
