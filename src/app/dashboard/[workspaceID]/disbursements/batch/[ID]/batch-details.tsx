'use client';
import { usePathname, useRouter } from 'next/navigation';

import CustomTable from '@/components/tables/table';
import { SINGLE_TRANSACTIONS_VALIDATION_COLUMNS } from '@/lib/table-columns';
import { Pagination } from '@/types';
import CardHeader from '@/components/base/card-header';
import usePaymentsStore from '@/context/payment-store';

export default function BatchDetails({
  transactions = [],
  pagination,
}: {
  transactions: any[];
  batchID?: string;
  pagination: Pagination;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { selectedBatch: batch } = usePaymentsStore();

  return (
    <>
      <div className="flex w-full flex-col justify-between md:flex-row md:items-center">
        <CardHeader
          classNames={{
            titleClasses: 'xl:text-2xl lg:text-xl font-bold',
            infoClasses: 'text-[15px] xl:text-base',
          }}
          infoText={
            'Details of the payment action batch files and the approval status'
          }
          // title={`${batch?.batch_name} - Batch Details`}
          title={
            batch?.batch_name
              ? `${batch?.batch_name}'s Details`
              : `Validated Records`
          }
        />
      </div>
      <CustomTable
        removeWrapper
        columns={SINGLE_TRANSACTIONS_VALIDATION_COLUMNS}
        rows={transactions}
        limitPerRow={20}
        pagination={pagination}
        handlePageChange={(page) => {
          router.replace(`${pathname}?page=${page}&&limit=20`);
        }}
      />
    </>
  );
}
