import { cn } from '../../../lib/cn'
import { controlClass } from './control'

export function Select({ className, children, ...props }) {
  return (
    <select className={cn(controlClass, 'h-9 cursor-pointer pr-8', className)} {...props}>
      {children}
    </select>
  )
}

export default Select
