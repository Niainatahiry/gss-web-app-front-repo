import { cn } from '../../../lib/cn'
import { controlClass } from './control'

export function Input({ className, ...props }) {
  return <input className={cn(controlClass, 'h-9', className)} {...props} />
}

export default Input
