import { cn } from '@/lib/utils'

interface LabelProps {
  children: React.ReactNode
  htmlFor?: string
  className?: string
}

export function Label({ children, htmlFor, className }: LabelProps) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn('block text-xs font-medium text-[#a3a3a3] mb-1.5', className)}
    >
      {children}
    </label>
  )
}
