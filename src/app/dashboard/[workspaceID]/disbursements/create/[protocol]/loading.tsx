'use client';

import OverlayLoader from '@/components/ui/overlay-loader';

export default function PaymentActionLoading({}) {
  return (
    <OverlayLoader
      classNames={{
        wrapper: 'static h-auto w-auto bg-transparent m-auto',
      }}
      description="Preparing your payment action..."
      show={true}
      title="Please wait"
    />
  );
}
