import {
  ArrowLeft,
  ArrowRight,
  Copy,
  LayoutDashboard,
  LogIn,
  LogOut,
  Play,
  Plus,
  Save,
  Search,
  Trash2,
  UserPlus,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const icons = {
  arrowLeft: ArrowLeft,
  arrowRight: ArrowRight,
  copy: Copy,
  dashboard: LayoutDashboard,
  login: LogIn,
  logout: LogOut,
  play: Play,
  plus: Plus,
  save: Save,
  search: Search,
  trash: Trash2,
  userPlus: UserPlus,
} satisfies Record<string, LucideIcon>

export type IconName = keyof typeof icons

type IconProps = {
  name: IconName
  className?: string
  size?: number
}

export function Icon({ name, className, size = 16 }: IconProps) {
  const Component = icons[name]
  return (
    <Component
      aria-hidden="true"
      className={cn('shrink-0', className)}
      size={size}
    />
  )
}
