import React, { useCallback } from 'react';
import { Tooltip, useDisclosure, addToast } from '@heroui/react';
import { Check, X } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';

import CustomTable from './table';
import { WALLET_HISTORY_COLUMNS } from '@/lib/table-columns';
import { formatCurrency, cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import useWalletStore from '@/context/wallet-store';
import { TASK_TYPE } from '@/lib/constants';
import { DateRangeFilter } from '@/types';
import { approveWalletPrefund } from '@/app/_actions/workspace-actions';
import PromptModal from '@/components/modals/prompt-modal';
import { Input } from '@/components/ui/input-field';

type WalletHistoryTableProps = {
  transactionData: any[];
  isLoading?: boolean;
  pagination?: any;
  handlePageChange?: (page: number) => void;
  handleCreatePrefund?: () => Promise<void>;
  permissions?: any;
  workspaceID: string;
  filters?: DateRangeFilter;
  updateFilters?: (filters: Partial<DateRangeFilter>) => void;
};

export function TransactionType({
  type,
  classNames,
}: {
  type: string;
  classNames?: {
    wrapper?: string;
    icon?: string;
    text?: string;
  };
}) {
  const taskType = TASK_TYPE[type];
  const Icon = taskType?.icon as React.ElementType;

  if (taskType) {
    return (
      <div
        className={cn(
          `inline-flex h-8 w-fit items-center justify-center gap-2 text-nowrap rounded-[4px] px-2 py-1.5`,
          `cursor-pointer px-4`,
          `bg-${taskType?.color}/10`,
          classNames?.wrapper,
        )}
      >
        <span className={cn(`text-${taskType?.color}`, classNames?.icon)}>
          <Icon className="h-5 w-5" />
        </span>
        <p
          className={cn(
            `text-sm font-medium leading-6`,
            `text-${taskType?.color}`,
            classNames?.text,
          )}
        >
          {taskType?.label}
        </p>
      </div>
    );
  }

  return null;
}

export default function WalletHistoryTable({
  transactionData,
  isLoading,
  pagination,
  handlePageChange,
  handleCreatePrefund,
  permissions,
  workspaceID,
  updateFilters,
}: WalletHistoryTableProps) {
  const queryClient = useQueryClient();
  const { isOpen, onClose, onOpen } = useDisclosure();

  const {
    setSelectedPrefund,
    selectedPrefund,
    prefundApproval,
    isLoading: loadingPrefund,
    setIsLoading,
    updatePrefundApproval,
  } = useWalletStore();

  // Handle date range change from CustomTable
  const handleDateRangeChange = useCallback(
    (dateRange: { start_date: string; end_date: string }) => {
      if (updateFilters) {
        updateFilters({
          start_date: dateRange.start_date,
          end_date: dateRange.end_date,
          page: 1, // Reset to first page when filtering
        });
      }
    },
    [updateFilters],
  );

  // Handle approve or reject actions
  const handleApproveOrReject = useCallback(
    (item: any, action: 'approved' | 'rejected') => {
      setSelectedPrefund(item);
      updatePrefundApproval({
        action: action,
        remarks: `Transaction was ${action}.`,
      });
      onOpen();
    },
    [setSelectedPrefund, updatePrefundApproval, onOpen],
  );

  // Handle approval submission
  const handleApproval = useCallback(async () => {
    if (!prefundApproval.remarks) {
      setIsLoading(false);
      addToast({
        title: 'Error',
        color: 'danger',
        description: 'Review reason is required.',
      });
      return;
    }

    if (!prefundApproval?.action) {
      setIsLoading(false);
      addToast({
        title: 'Error',
        color: 'danger',
        description: 'Action is required!',
      });
      return;
    }

    setIsLoading(true);
    const response = await approveWalletPrefund(
      prefundApproval,
      selectedPrefund?.id,
      workspaceID,
    );

    if (!response?.success) {
      setIsLoading(false);
      addToast({
        title: 'Error',
        color: 'danger',
        description: response.message,
      });
      return;
    }

    setIsLoading(false);
    addToast({
      title: 'Success',
      color: 'success',
      description: 'Submitted successfully!',
    });
    queryClient.invalidateQueries();
    onClose();
  }, [
    prefundApproval,
    selectedPrefund,
    workspaceID,
    setIsLoading,
    queryClient,
    onClose,
  ]);

  return (
    <>
      <div className="w-full">
        <CustomTable
          removeWrapper
          columns={WALLET_HISTORY_COLUMNS}
          rows={transactionData.map((row: any) => ({
            ...row,
            amount: formatCurrency(row?.amount),
            transaction_type: <TransactionType type={row?.transaction_type} />,
            actions: (
              <div className="flex gap-2 items-center justify-end">
                {row?.status == 'pending' ? (
                  permissions?.can_approve && (
                    <>
                      <Tooltip
                        content="Reject Transaction"
                        placement="top"
                        color="danger"
                      >
                        <Button
                          isIconOnly
                          className="h-8 w-8"
                          color="danger"
                          size="sm"
                          onClick={() => handleApproveOrReject(row, 'rejected')}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </Tooltip>
                      <Tooltip
                        content="Approve Transaction"
                        placement="top"
                        color="success"
                      >
                        <Button
                          isIconOnly
                          className="h-8 w-8"
                          size="sm"
                          onClick={() => handleApproveOrReject(row, 'approved')}
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                      </Tooltip>
                    </>
                  )
                ) : (
                  <div className="flex w-full max-w-max">
                    {row.isPrefunded ? (
                      <Button
                        size="md"
                        variant="light"
                        color="success"
                        className="w-full px-5 text-lg"
                      >
                        ✔️
                      </Button>
                    ) : (
                      <Button
                        size="md"
                        variant="light"
                        color={row?.status == 'approved' ? 'warning' : 'danger'}
                        className="w-full px-5 text-lg"
                      >
                        {row?.status == 'pending' || row?.status == 'approved'
                          ? '⚠️'
                          : '❌'}
                      </Button>
                    )}
                  </div>
                )}
              </div>
            ),
          }))}
          isLoading={isLoading}
          limitPerRow={pagination?.limit}
          pagination={pagination}
          handlePageChange={handlePageChange}
          searchKeys={['narration', 'transaction_description', 'amount']}
          emptyTitleText="No Wallet Transactions"
          emptyDescriptionText="You have not made any wallet transactions yet."
          permissions={permissions}
          actionHandler={{
            enabled: false, // ENABLE WHEN CREATE PREFUND ON MODAL IS ENABLED
            buttonText: 'Create Prefund',
            onAction: handleCreatePrefund,
          }}
          filters={{
            dateFormat: 'dd-MMM-yyyy hh:mm:ss a',
            status: {
              enabled: true,
              options: [
                { name: 'Success', uid: 'success' },
                { name: 'Approved', uid: 'approved' },
                { name: 'Pending', uid: 'pending' },
                { name: 'Rejected', uid: 'rejected' },
              ],
            },
            columns: {
              enabled: true,
            },
            dateRange: {
              enabled: false, // TO BE ENABLED LATER
              dateField: 'created_at',
              onDateRangeChange: handleDateRangeChange,
            },
          }}
        />
      </div>

      {/* Approval Modal */}
      <PromptModal
        confirmText="Confirm"
        isDisabled={loadingPrefund}
        isDismissable={false}
        isLoading={loadingPrefund}
        isOpen={isOpen}
        title="Approve Wallet Deposit Transaction"
        onClose={onClose}
        onConfirm={handleApproval}
      >
        <p className="-mt-4 mb-2 text-sm leading-6 text-foreground/70">
          Are you sure you want to <strong>{prefundApproval?.action}</strong>{' '}
          the wallet transaction of{' '}
          <code className="rounded-md bg-primary/10 p-1 px-2 font-semibold text-primary-700">
            {formatCurrency(selectedPrefund?.amount || '0')}
          </code>
          ?
        </p>
        <Input
          isDisabled={loadingPrefund}
          label="Review/Remarks"
          placeholder="Enter a review remark"
          onChange={(e) =>
            updatePrefundApproval({
              remarks: e.target.value,
            })
          }
        />
      </PromptModal>
    </>
  );
}
