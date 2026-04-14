import { cn } from '@/lib/utils'

interface CardProps {
  children: React.ReactNode
  className?: string
  onClick?: () => void
  hoverable?: boolean
}

export function Card({ children, className, onClick, hoverable }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-4',
        hoverable && 'cursor-pointer hover:border-[#3a3a3a] hover:bg-[#1e1e1e] transition-all',
        className
      )}
    >
      {children}
    </div>
  )
}
