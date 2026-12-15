import {
  AppWindow,
  Archive,
  ArrowLeft,
  ArrowRight,
  BookMarked,
  BookOpen,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronsDown,
  ChevronsUp,
  Clock,
  Columns2,
  Compass,
  Eraser,
  Copy,
  FileText,
  FolderOpen,
  GitFork,
  Globe,
  GraduationCap,
  Highlighter,
  History,
  Home,
  Landmark,
  Languages,
  Layers,
  Library,
  Link2,
  ListTree,
  Map,
  Maximize2,
  Menu,
  MessageSquareText,
  Minimize2,
  Minus,
  Music,
  MoreHorizontal,
  NotebookPen,
  Palette,
  PanelRight,
  PanelRightClose,
  PanelRightOpen,
  Pause,
  Pin,
  Play,
  Plus,
  Scale,
  ScrollText,
  Search,
  Share2,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Square,
  Star,
  Undo2,
  User,
  Users,
  Volume2,
  Wrench,
  Headphones,
  PenLine,
  X,
  type LucideProps,
} from 'lucide-react';

export type DaletIconName =
  | 'home'
  | 'book'
  | 'book-marked'
  | 'lexicon'
  | 'notes'
  | 'compass'
  | 'layers'
  | 'palette'
  | 'search'
  | 'columns'
  | 'archive'
  | 'map'
  | 'clock'
  | 'calendar'
  | 'history'
  | 'scroll'
  | 'star'
  | 'library'
  | 'landmark'
  | 'users'
  | 'globe'
  | 'scale'
  | 'sliders'
  | 'git-fork'
  | 'link'
  | 'pin'
  | 'folder'
  | 'commentary'
  | 'theology'
  | 'list-tree'
  | 'highlighter'
  | 'share'
  | 'copy'
  | 'plus'
  | 'minus'
  | 'arrow-right'
  | 'arrow-left'
  | 'menu'
  | 'close'
  | 'check'
  | 'chevron-left'
  | 'chevron-right'
  | 'chevron-down'
  | 'chevron-up'
  | 'chevrons-down'
  | 'chevrons-up'
  | 'panel-open'
  | 'panel-close'
  | 'volume'
  | 'play'
  | 'pause'
  | 'stop'
  | 'skip-back'
  | 'skip-forward'
  | 'eraser'
  | 'undo'
  | 'more'
  | 'wrench'
  | 'headphones'
  | 'pencil'
  | 'notebook'
  | 'user'
  | 'music'
  | 'window-popup'
  | 'window-drawer'
  | 'fullscreen'
  | 'restore-window';

interface DaletIconProps extends Omit<LucideProps, 'ref'> {
  name: DaletIconName;
}

const ICON_COMPONENTS = {
  home: Home,
  book: BookOpen,
  'book-marked': BookMarked,
  lexicon: Languages,
  notes: FileText,
  compass: Compass,
  layers: Layers,
  palette: Palette,
  search: Search,
  columns: Columns2,
  archive: Archive,
  map: Map,
  clock: Clock,
  calendar: Calendar,
  history: History,
  scroll: ScrollText,
  star: Star,
  library: Library,
  landmark: Landmark,
  users: Users,
  globe: Globe,
  scale: Scale,
  sliders: SlidersHorizontal,
  'git-fork': GitFork,
  link: Link2,
  pin: Pin,
  folder: FolderOpen,
  commentary: MessageSquareText,
  theology: GraduationCap,
  'list-tree': ListTree,
  highlighter: Highlighter,
  share: Share2,
  copy: Copy,
  plus: Plus,
  minus: Minus,
  'arrow-right': ArrowRight,
  'arrow-left': ArrowLeft,
  menu: Menu,
  close: X,
  check: Check,
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  'chevron-down': ChevronDown,
  'chevron-up': ChevronUp,
  'chevrons-down': ChevronsDown,
  'chevrons-up': ChevronsUp,
  'panel-open': PanelRightOpen,
  'panel-close': PanelRightClose,
  volume: Volume2,
  play: Play,
  pause: Pause,
  stop: Square,
  'skip-back': SkipBack,
  'skip-forward': SkipForward,
  eraser: Eraser,
  undo: Undo2,
  more: MoreHorizontal,
  wrench: Wrench,
  headphones: Headphones,
  pencil: PenLine,
  notebook: NotebookPen,
  user: User,
  music: Music,
  'window-popup': AppWindow,
  'window-drawer': PanelRight,
  fullscreen: Maximize2,
  'restore-window': Minimize2,
} as const;

/**
 * Catálogo unificado de ícones da plataforma com espessura de traço uniforme (1.65)
 * para manter consistência visual acadêmica em todo o sistema.
 */
export function DaletIcon({
  name,
  size = 18,
  strokeWidth = 1.65,
  className = '',
  ...props
}: DaletIconProps) {
  const IconComponent = ICON_COMPONENTS[name];
  return (
    <IconComponent
      size={size}
      strokeWidth={strokeWidth}
      aria-hidden="true"
      className={`shrink-0 ${className}`}
      {...props}
    />
  );
}
