import React from 'react';
import { PageProps } from '@/types';
import DisbursementReports from './disbursements-report';

export default async function DisbursementReportsPage({ params }: PageProps) {
  const workspaceID = (await params)?.workspaceID as string;
  return (
    <>
      <DisbursementReports workspaceID={workspaceID} />
    </>
  );
}
