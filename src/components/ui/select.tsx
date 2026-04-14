import { cn } from '@/lib/utils'
import { type SelectHTMLAttributes, forwardRef } from 'react'

const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(
        'w-full h-9 px-3 text-sm bg-[#111] border border-[#2a2a2a] rounded-lg text-[#e5e5e5] focus:outline-none focus:border-[#6366f1] transition-colors cursor-pointer appearance-none',
        className
      )}
      {...props}
    >
      {children}
    </select>
  )
)
Select.displayName = 'Select'
export { Select }
