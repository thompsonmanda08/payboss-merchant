import {
  getCheckoutInfo,
  validateCheckoutData,
} from '@/app/_actions/checkout-actions';
import { capitalize } from '@/lib/utils';

import Checkout from '../_components/checkout';
import ActionableEmptyState from '@/components/elements/empty-state-with-action';
import { MessageCircleQuestionMark } from 'lucide-react';
import Card from '@/components/base/custom-card';

async function CheckoutPage({ searchParams }: any) {
  const queryParams = await searchParams;

  let checkoutData = {
    workspaceID: queryParams?.workspace_id || '',
    checkoutID: queryParams?.checkout_id || '',
    amount: parseFloat(queryParams?.amount).toFixed(2) || '',
    transactionID: queryParams?.transaction_id || '',
    serviceID: queryParams?.service_id || '',
  };

  // FIRST POST CHECKOUT DATA TO LOG CHECKOUT INFO FOR VALIDATION
  const validation = await validateCheckoutData({
    ...checkoutData,
  });

  if (!validation?.success) {
    return (
      <Card className="p-6 py-0 max-w-sm aspect-square shadow-none m-auto">
        <ActionableEmptyState
          Icon={MessageCircleQuestionMark}
          className={'max-h-fit m-auto'}
          classNames={{
            icon: 'h-32 w-32 mb-4',
            title: 'text-lg md:text-xl',
            description: 'text-sm md:text-base',
            button: 'mt-4',
          }}
          // goBack={true}
          description={capitalize(validation?.message)}
          title={'Checkout Error'}
          href="/"
        ></ActionableEmptyState>
      </Card>
    );
  }

  const [checkout] = await Promise.all([
    getCheckoutInfo(checkoutData?.checkoutID, checkoutData?.serviceID),
  ]);

  checkoutData = {
    ...checkoutData,
    ...(checkout?.data || {}),
  };

  return (
    <>
      <Checkout checkoutData={checkoutData} />
    </>
  );
}

export default CheckoutPage;
