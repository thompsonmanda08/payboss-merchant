'use client';
import {
  Modal,
  ModalContent,
  ModalBody,
  ModalHeader,
  ModalFooter,
  Chip,
} from '@heroui/react';
import { useState } from 'react';

import ApproverAction from '@/app/dashboard/[workspaceID]/disbursements/_components/approver-action';
import CardHeader from '@/components/base/card-header';
import usePaymentsStore from '@/context/payment-store';
import { useBatchDetails } from '@/hooks/use-query-data';
import CustomTable from '@/components/tables/table';
import { SINGLE_TRANSACTIONS_VALIDATION_COLUMNS } from '@/lib/table-columns';
import { TRANSACTION_STATUS_COLOR_MAP } from '@/lib/constants';
import { cn } from '@/lib/utils';

export default function BatchDetailsModal({
  workspaceID,
  onClose,
}: {
  workspaceID: string;
  onClose?: () => void;
}) {
  const [pagination, setPagination] = useState({ page: 1, limit: 10 });
  const { selectedBatch, openBatchDetailsModal, setOpenBatchDetailsModal } =
    usePaymentsStore();

  const { data: batchResponse, isLoading } = useBatchDetails({
    workspaceID,
    batchID: selectedBatch?.id || selectedBatch?.ID || '',
    filters: { ...pagination },
  });

  const batch = selectedBatch;
  const transactions = batchResponse?.data?.details || [];

  const PAGINATION = {
    ...batchResponse?.data?.pagination,
    ...pagination,
  };

  return (
    <>
      <Modal
        isDismissable={false}
        isOpen={openBatchDetailsModal}
        // size={'5xl'}
        backdrop="blur"
        classNames={{
          backdrop: '',
          base: 'max-w-[calc(100vw-180px)] min-h-[calc(100vh-200px)]',
        }}
        onClose={() => {
          onClose?.();
          setOpenBatchDetailsModal(false);
        }}
      >
        <ModalContent>
          <>
            <ModalHeader className="flex gap-1 items-end justify-between">
              <CardHeader
                infoText={'Details for the payment action batch files'}
                title={
                  <>
                    Batch Details{' '}
                    {batch && (
                      <span className="capitalize">
                        - ({batch?.batch_name || batch?.name}){' '}
                      </span>
                    )}
                    {batch?.status && (
                      <Chip
                        className={cn(
                          'h-max min-h-max  ml-1 cursor-pointer rounded-lg bg-gradient-to-tr px-4 py-1 font-medium capitalize text-white',
                          TRANSACTION_STATUS_COLOR_MAP[
                            batch?.status as keyof typeof TRANSACTION_STATUS_COLOR_MAP
                          ],
                        )}
                      >
                        {batch?.status}{' '}
                      </Chip>
                    )}
                  </>
                }
              />
            </ModalHeader>

            <ModalBody>
              <CustomTable
                removeWrapper
                columns={SINGLE_TRANSACTIONS_VALIDATION_COLUMNS}
                rows={transactions}
                limitPerRow={10}
                isLoading={isLoading}
                pagination={PAGINATION}
                handlePageChange={(page) => {
                  setPagination((prev) => ({ ...prev, page }));
                }}
              />
            </ModalBody>
          </>
          <ModalFooter>
            <ApproverAction workspaceID={workspaceID} />
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}
