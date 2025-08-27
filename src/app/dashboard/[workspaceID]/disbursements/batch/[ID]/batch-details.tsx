'use client';
import { usePathname, useRouter } from 'next/navigation';

import CustomTable from '@/components/tables/table';
import { SINGLE_TRANSACTIONS_VALIDATION_COLUMNS } from '@/lib/table-columns';
import { Pagination } from '@/types';
import usePaymentsStore from '@/context/payment-store';
import Card from '@/components/base/custom-card';
import CardHeader from '@/components/base/card-header';

export default function BatchDetails({
  batch = [],
  pagination,
}: {
  batch: any;
  batchID?: string;
  pagination: Pagination;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const { selectedBatch } = usePaymentsStore();

  return (
    <>
      <CustomTable
        removeWrapper
        columns={SINGLE_TRANSACTIONS_VALIDATION_COLUMNS}
        rows={batch}
        limitPerRow={20}
        pagination={pagination}
        handlePageChange={(page) => {
          router.replace(`${pathname}?page=${page}&&limit=20`);
        }}
      />
    </>
  );
}
