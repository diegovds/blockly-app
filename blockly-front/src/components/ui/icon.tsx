import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Award,
  CircleCheck,
  CircleHelp,
  CircleX,
  Copy,
  Eye,
  ImagePlus,
  Info,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Minus,
  Play,
  Plus,
  RotateCcw,
  Save,
  Search,
  Square,
  Trash2,
  User,
  UserPlus,
  X,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const icons = {
  arrowLeft: ArrowLeft,
  arrowRight: ArrowRight,
  arrowUp: ArrowUp,
  arrowUpRight: ArrowUpRight,
  award: Award,
  circleCheck: CircleCheck,
  circleX: CircleX,
  copy: Copy,
  eye: Eye,
  help: CircleHelp,
  imagePlus: ImagePlus,
  info: Info,
  dashboard: LayoutDashboard,
  login: LogIn,
  logout: LogOut,
  menu: Menu,
  minus: Minus,
  play: Play,
  plus: Plus,
  rotateCcw: RotateCcw,
  save: Save,
  search: Search,
  square: Square,
  trash: Trash2,
  user: User,
  userPlus: UserPlus,
  x: X,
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
