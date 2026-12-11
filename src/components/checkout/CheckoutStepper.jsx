import { Check } from 'lucide-react'
import { checkoutStepper } from '../../checkout/checkoutStepper'
import { cn } from '../../lib/cn'

const { Stepper } = checkoutStepper

/**
 * Checkout progress indicator built on Stepperize's accessible primitives.
 *
 * - The label lives inside the trigger, so the whole step is clickable and
 *   has a single accessible name.
 * - The trigger is 44px tall, the minimum comfortable touch target.
 * - `data-state` carries the step state; the connector after a completed
 *   step turns yellow to show progress.
 */
function CheckoutStepper() {
  return (
    <nav aria-label="Étapes de la commande">
      <Stepper.List className="mx-auto flex w-full max-w-2xl items-center justify-center gap-1 sm:gap-2">
        {(step, index) => (
          <Stepper.Item
            key={step.id}
            className={cn(
              'flex shrink-0 items-center',
              "after:ml-1 after:hidden after:h-px after:w-8 after:bg-white/10 after:content-[''] last:after:hidden",
              'sm:after:ml-2 sm:after:block sm:after:w-14 lg:after:w-16',
              'data-[state=complete]:after:bg-secondary/60'
            )}
          >
            <Stepper.Trigger
              className={cn(
                'flex min-h-11 cursor-pointer items-center gap-2 rounded-control px-2',
                'font-display text-[11px] font-medium uppercase tracking-[0.12em]',
                'text-white/60 transition-colors duration-200',
                'hover:text-white/80',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-canvas',
                'data-[state=current]:cursor-default data-[state=current]:text-white',
                'data-[state=complete]:text-white/70',
                'data-disabled:pointer-events-none'
              )}
            >
              <Stepper.Indicator
                className={cn(
                  'group grid h-7 w-7 shrink-0 place-items-center rounded-full border',
                  'font-display text-[11px] font-semibold transition-colors duration-200',
                  'border-white/15 bg-transparent text-white/70',
                  'data-[state=current]:border-2 data-[state=current]:border-secondary data-[state=current]:bg-transparent data-[state=current]:text-secondary',
                  'data-[state=complete]:border-secondary data-[state=complete]:bg-secondary data-[state=complete]:text-secondary-700'
                )}
              >
                <span className="group-data-[state=complete]:hidden">
                  {index + 1}
                </span>
                <Check
                  size={14}
                  strokeWidth={3}
                  className="hidden group-data-[state=complete]:block"
                />
              </Stepper.Indicator>

              <Stepper.Title />
            </Stepper.Trigger>
          </Stepper.Item>
        )}
      </Stepper.List>
    </nav>
  )
}

export default CheckoutStepper
