import { Switch as BaseSwitch } from '@base-ui/react/switch';
import type * as React from 'react';
import { cn } from '@/lib/utils';

export interface SwitchProps extends Omit<React.ComponentProps<typeof BaseSwitch.Root>, 'className'> {
  readonly className?: string;
}

/** Base UI accessible toggle switch with shadcn default styling. */
export function Switch({ className, ...props }: SwitchProps) {
  return (
    <BaseSwitch.Root
      data-slot="switch"
      className={cn(
        'peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border border-transparent bg-input p-0.5 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 data-[checked]:bg-primary',
        className,
      )}
      {...props}
    >
      <BaseSwitch.Thumb className="pointer-events-none block size-4 rounded-full bg-background shadow-xs transition-transform data-[checked]:translate-x-4" />
    </BaseSwitch.Root>
  );
}
