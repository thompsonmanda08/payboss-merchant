'use client';

import { Alert, Pagination, addToast } from '@heroui/react';
import React, { useState } from 'react';
import { useEffect } from 'react';

import PrefundsTable from '@/components/tables/prefunds-table';
import { Button } from '@/components/ui/button';
import usePaymentsStore from '@/context/payment-store';
import { useActivePrefunds } from '@/hooks/use-query-data';

const SelectPrefund = ({
  navigateForward,
  workspaceID,
  protocol,
}: {
  navigateForward: () => void;
  workspaceID: string;
  protocol: string;
}) => {
  const [pagination, setPagination] = useState({ page: 1, limit: 5 });
  const [selectedKeys, setSelectedKeys] = React.useState(new Set([]));

  const { paymentAction, updatePaymentFields, error, setError } =
    usePaymentsStore();

  function handleProceed() {
    setError({ status: false, message: '' });

    if (paymentAction?.prefund_id !== '' || selectedKeys.size !== 0) {
      const prefund = walletActivePrefunds.find(
        (prefund: any) => prefund.ID === paymentAction?.prefund_id,
      );

      if (prefund.isLocked) {
        setError({ status: true, message: 'This prefund is locked!' });
        addToast({
          title: 'Error',
          color: 'danger',
          description: 'This prefund is locked!',
        });
        return;
      }

      if (prefund) {
        updatePaymentFields({ prefund, protocol });
        navigateForward();
      }

      return;
    }

    setError({ status: true, message: 'You need to select a prefund!' });
    addToast({
      title: 'Error',
      color: 'danger',
      description: 'You need to select a prefund!',
    });
  }

  useEffect(() => {
    updatePaymentFields({ prefund_id: selectedKeys.values().next().value });
  }, [selectedKeys]);

  const { data: prefundResponse, isLoading } = useActivePrefunds({
    workspaceID,
    pagination,
  });

  const activePrefunds = prefundResponse?.data?.data || [];

  const PAGINATION = {
    ...pagination,
    ...prefundResponse?.data?.pagination,
  };

  return (
    <>
      <div className="mt-4 flex h-full w-full flex-col gap-5">
        <PrefundsTable
          removeWrapper
          emptyDescriptionText={
            'You have no active prefunds available at this moment'
          }
          emptyTitleText={'Unavailable Prefunds'}
          isLoading={isLoading}
          rows={activePrefunds}
          selectedKeys={selectedKeys}
          setSelectedKeys={setSelectedKeys}
        />

        {error?.status && (
          <Alert
            classNames={{
              base: 'items-center',
            }}
            color="danger"
          >
            {error.message}
          </Alert>
        )}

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
          <Button
            isDisabled={isLoading || selectedKeys.size === 0}
            onClick={handleProceed}
          >
            Next
          </Button>
        </div>
      </div>
    </>
  );
};

export default SelectPrefund;
