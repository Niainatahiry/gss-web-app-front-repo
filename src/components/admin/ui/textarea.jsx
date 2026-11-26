import { cn } from '../../../lib/cn'
import { controlClass } from './control'

export function Textarea({ className, ...props }) {
  return <textarea className={cn(controlClass, 'min-h-24 resize-y', className)} {...props} />
}

export default Textarea
