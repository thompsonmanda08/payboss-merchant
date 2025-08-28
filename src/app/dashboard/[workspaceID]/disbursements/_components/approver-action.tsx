'use client';
import { useDisclosure, addToast, Checkbox, Alert } from '@heroui/react';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { CheckCircle } from 'lucide-react';
import React, { useState } from 'react';

import {
  reviewBatch,
  submitBatchForApproval,
} from '@/app/_actions/transaction-actions';
import PromptModal from '@/components/modals/prompt-modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input-field';
import usePaymentsStore from '@/context/payment-store';
import { useWorkspaceInit } from '@/hooks/use-query-data';
import { formatCurrency } from '@/lib/utils';

const ApproverAction = ({ workspaceID }: { workspaceID: string }) => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { isOpen, onClose, onOpen } = useDisclosure();
  const {
    isOpen: isSubmitOpen,
    onClose: onSubmitClose,
    onOpen: onSubmitOpen,
  } = useDisclosure();
  const {
    isOpen: isSuccessOpen,
    onClose: onSuccessClose,
    onOpen: onSuccessOpen,
  } = useDisclosure();
  const [agreed, setAgreed] = useState(true);
  const [successMessage, setSuccessMessage] = useState('');

  const {
    closeRecordsModal,
    setOpenBatchDetailsModal,
    selectedBatch: batch,

    error,
    setError,
  } = usePaymentsStore();

  const { data: workspaceInit } = useWorkspaceInit(workspaceID);
  const permissions = workspaceInit?.data?.workspacePermissions;
  const activeWorkspace = workspaceInit?.data?.activeWorkspace || {};
  const workspaceWalletBalance = activeWorkspace?.balance;

  const [isLoading, setIsLoading] = useState(false);
  const [isApproval, setIsApproval] = useState(true);
  const [approve, setApprove] = useState({
    action: 'approve', //approve or reject
    remarks: '',
  });

  async function handleApproval() {
    setError({ status: false, message: '' });
    if (!permissions?.can_approve) {
      addToast({
        color: 'danger',
        title: 'Unauthorized!',
        description: 'You do not have permissions to perform this action',
      });
      setError({
        status: true,
        message: 'You do not have permissions to perform this action',
      });
      setIsLoading(false);

      return;
    }

    if (
      isApproval &&
      parseFloat(batch?.total_amount) > parseFloat(workspaceWalletBalance)
    ) {
      setIsLoading(false);
      addToast({
        title: 'Error',
        color: 'danger',
        description: 'Insufficient funds in workspace wallet',
      });
      setError({
        status: true,
        message: 'Insufficient funds in workspace wallet',
      });

      return;
    }

    if (!approve.remarks) {
      setIsLoading(false);
      addToast({
        title: 'Error',
        color: 'danger',
        description: 'Review reason is required!',
      });
      setError({
        status: true,
        message: 'Review reason is required!',
      });

      return;
    }

    setIsLoading(true);
    const response = await reviewBatch(batch?.id, approve);

    // selectedActionType.name == PAYMENT_SERVICE_TYPES[0].name
    //   ? await reviewBatch(batch?.id, approve)
    //   : await reviewSingleTransaction(batch?.id, approve);

    if (!response?.success) {
      setIsLoading(false);
      addToast({
        title: 'Error',
        color: 'danger',
        description: response?.message,
      });
      setError({
        status: true,
        message: response?.message,
      });

      return;
    }

    setIsLoading(false);

    addToast({
      title: 'Success',
      color: 'success',
      description: `Bulk transaction ${isApproval ? 'approved' : 'rejected'}!`,
    });

    // PERFORM QUERY INVALIDATION TO UPDATE THE STATE OF THE UI
    queryClient.invalidateQueries();

    closeRecordsModal();
    setOpenBatchDetailsModal(false);
    onClose();
  }

  function handleReject() {
    setApprove((prev) => ({ ...prev, action: 'reject' }));
    setIsApproval(false);
    onOpen();
  }

  function handleClosePrompts() {
    setApprove({
      action: 'approve', //approve or reject
      remarks: '',
    });
    setError({ status: false, message: '' });
    setIsApproval(true);
    setIsLoading(false);
    onSuccessClose();
    onSubmitClose();
    onClose();
  }

  async function handleSubmitForApproval() {
    if (batch?.number_of_records != batch?.number_of_valid_records) {
      addToast({
        title: 'Error',
        color: 'danger',
        description: 'Some records are still invalid!',
      });

      return;
    }

    if (parseFloat(batch?.valid_amount) > parseFloat(workspaceWalletBalance)) {
      addToast({
        title: 'Error',
        color: 'danger',
        description: 'Insufficient funds in the wallet!',
      });
      setIsLoading(false);

      return;
    }

    if (!permissions.can_initiate) {
      addToast({
        title: 'NOT ALLOWED',
        color: 'danger',
        description: 'You do not have permissions to perform this action',
      });
      setError({
        status: true,
        message: 'You do not have permissions to perform this action',
      });

      return;
    }

    setIsLoading(true);
    const response = await submitBatchForApproval(batch?.id);

    if (!response?.success) {
      addToast({
        title: 'Error',
        color: 'danger',
        description: response?.message,
      });
      setIsLoading(false);

      return;
    }

    // PERFORM QUERY INVALIDATION TO UPDATE THE STATE OF THE UI
    queryClient.invalidateQueries();

    addToast({
      title: 'Success',
      color: 'success',
      description: 'Records submitted successfully!',
    });

    setSuccessMessage('Batch has been successfully submitted for approval!');
    handleClosePrompts();
    onSuccessOpen();

    return;
  }

  function handleSuccessClose() {
    onSuccessClose();
    closeRecordsModal();
    setOpenBatchDetailsModal(false);
    queryClient.invalidateQueries();
    handleClosePrompts();
    // ROUTE TO THE DISBURSEMENTS PAGE
    // router.replace(`/dashboard/${workspaceID}/disbursements`, );
    window.location.href = `/dashboard/${workspaceID}/disbursements`;
  }

  const isReadyForApproval =
    permissions?.can_approve && batch?.status.toLowerCase() == 'review';

  const isReadyForReview =
    batch?.status?.toLowerCase() == 'submitted' && permissions?.can_initiate;

  return (
    <>
      <div className="flex w-full flex-col md:flex-row justify-between items-start gap-4 ">
        {/* INITIATOR & APPROVER ACTIONS */}
        {(isReadyForApproval || isReadyForReview) && (
          <Checkbox
            className="flex items-start mb-4"
            classNames={{
              label: 'flex flex-col items-start -mt-1',
            }}
            color="primary"
            isSelected={agreed}
            size="lg"
            onValueChange={setAgreed}
          >
            <span className="max-w-xl lg:max-w-3xl text-xs font-medium text-slate-500 md:text-sm">
              I confirm that all the records are valid and ready for
              {isReadyForApproval ? ' disbursement.' : ' approval.'} <br />
              <span className="text-primary-600 italic">
                {isReadyForApproval
                  ? 'This action will trigger the fund disbursement action and cannot not be reversed!'
                  : 'This batch will be sent to the admin/approver for review and approval!'}
              </span>{' '}
            </span>
          </Checkbox>
        )}

        <div className="flex flex-col gap-8">
          {isReadyForReview && (
            <div className="mx-auto gap-4">
              <Button
                isDisabled={isLoading || !agreed}
                size={'lg'}
                onClick={onSubmitOpen}
              >
                Submit For Approval
              </Button>
            </div>
          )}
          {isReadyForApproval && (
            <div className=" flex w-full max-w-xs items-end justify-end gap-4">
              <Button
                size="lg"
                className={'flex-1 bg-red-500/10'}
                color="danger"
                variant="light"
                isDisabled={isLoading || !agreed}
                onClick={handleReject}
              >
                Reject Batch
              </Button>
              <Button
                size="lg"
                className={'flex-1'}
                isDisabled={isLoading || !agreed}
                isLoading={isLoading}
                onClick={onOpen}
              >
                Approve Batch
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* APPROVAL PROMPT */}
      <PromptModal
        confirmText="Confirm"
        isDisabled={isLoading}
        isDismissable={false}
        isLoading={isLoading}
        isOpen={isOpen}
        title="Approve Bulk Transaction"
        onClose={handleClosePrompts}
        onConfirm={handleApproval}
        // onOpen={onOpen}
      >
        <p className="-mt-4 mb-2 text-sm leading-6 text-foreground/70">
          Are you sure you want to {approve.action} the batch transaction{' '}
          <code className="rounded-md bg-primary/10 p-1 px-2 font-semibold text-primary-700">
            {`${batch?.batch_name} - (${formatCurrency(batch?.total_amount)})`}
          </code>{' '}
          {isApproval ? 'to run against your PayBoss Wallet balance.' : ''}
        </p>
        <Input
          isDisabled={isLoading}
          label="Review"
          placeholder="Enter a review remark"
          onChange={(e) =>
            setApprove((prev) => ({ ...prev, remarks: e.target.value }))
          }
        />
      </PromptModal>

      {/* REVIEW PROMPT */}
      <PromptModal
        backdrop="blur"
        confirmText="Submit for Approval"
        isDisabled={isLoading}
        isDismissable={false}
        isLoading={isLoading}
        isOpen={isSubmitOpen}
        title="Submit Batch for Approval"
        onClose={handleClosePrompts}
        onConfirm={handleSubmitForApproval}
      >
        <p className="-mt-4 mb-2 text-sm leading-6 text-foreground/70">
          Are you sure you want to submit the batch{' '}
          <code className="rounded-md bg-primary/10 p-1 px-2 font-semibold text-primary-700">
            {`${batch?.batch_name} - (${formatCurrency(batch?.total_amount)})`}
          </code>{' '}
          for approval? This batch will be sent to the admin/approver for
          review.
        </p>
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
      </PromptModal>

      <PromptModal
        hideCloseButton
        removeActionButtons
        isDismissable={false}
        isOpen={isSuccessOpen}
        onClose={handleSuccessClose}
        onConfirm={handleSuccessClose}
      >
        <div className="flex flex-col items-center text-center p-10">
          <CheckCircle className="h-24 w-24 text-green-500 mb-4" />
          <h3 className="text-lg font-semibold mb-2">
            Batch Submitted Successfully!
          </h3>
          <p className="text-sm text-foreground/70">{successMessage}</p>
        </div>
      </PromptModal>
    </>
  );
};

export default ApproverAction;
