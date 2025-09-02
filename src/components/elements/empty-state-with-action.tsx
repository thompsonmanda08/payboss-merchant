import Link from 'next/link';
import { PropsWithChildren } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { CircleAlertIcon } from 'lucide-react';

function ActionableEmptyState({
  Icon = CircleAlertIcon,
  title,
  description,
  className,
  classNames,
  href,
  buttonText,
  onButtonClick,
  children,
}: PropsWithChildren & {
  Icon?: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  title: string;
  description: string;
  className?: string;
  classNames?: {
    icon?: string;
    container?: string;
    title?: string;
    description?: string;
    button?: string;
  };
  href?: string;
  buttonText?: string;
  onButtonClick?: () => void;
}) {
  return (
    <div
      className={cn(
        'my-12 flex h-full w-full flex-col items-center justify-center text-gray-300',
        className,
      )}
    >
      <Icon className={cn('w-24 h-24 text-foreground/20', classNames?.icon)} />
      <h4
        className={cn(
          'text-center text-lg leading-6 text-foreground font-semibold',
          classNames?.title,
        )}
      >
        {title}
      </h4>
      <p
        className={cn(
          'mb-2 text-center text-xs sm:text-sm text-foreground/80 leading-6',
          classNames?.description,
        )}
      >
        {description}
      </p>
      {children ||
        (!onButtonClick && href ? (
          <Button
            as={Link}
            className={cn('w-full', classNames?.button)}
            href={href || '/'}
          >
            {buttonText || 'Go Home'}
          </Button>
        ) : onButtonClick ? (
          <Button
            className={cn('w-full', classNames?.button)}
            onClick={onButtonClick}
          >
            {buttonText || 'Done'}
          </Button>
        ) : null)}
    </div>
  );
}

export default ActionableEmptyState;
