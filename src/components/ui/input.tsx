import { cn } from '@/lib/utils'
import { type InputHTMLAttributes, forwardRef } from 'react'

const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'w-full h-9 px-3 text-sm bg-[#111] border border-[#2a2a2a] rounded-lg text-[#e5e5e5] placeholder-[#555] focus:outline-none focus:border-[#6366f1] transition-colors',
        className
      )}
      {...props}
    />
  )
)
Input.displayName = 'Input'
export { Input }
