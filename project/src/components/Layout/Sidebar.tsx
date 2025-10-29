import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  Home, 
  BarChart3, 
  Upload, 
  Cloud, 
  Recycle, 
  Wind, 
  Settings,
  PanelLeft
} from 'lucide-react'

interface SidebarProps {
  activeTab: string
  onTabChange: (tab: string) => void
  isCollapsed: boolean
  onToggle: () => void
}

const sidebarItems = [
  { id: 'overview', label: 'Overview', icon: Home },
  { id: 'traffic', label: 'Traffic Analytics', icon: BarChart3 },
  { id: 'weather', label: 'Weather', icon: Cloud },
  { id: 'waste', label: 'Waste AI', icon: Recycle },
  { id: 'air-quality', label: 'Air Quality', icon: Wind },
  { id: 'settings', label: 'Settings', icon: Settings }
]

export function Sidebar({ activeTab, onTabChange, isCollapsed, onToggle }: SidebarProps) {
  return (
    <div className={cn(
      "border-r bg-card transition-all duration-300",
      isCollapsed ? "w-16" : "w-64"
    )}>
      <div className="flex h-14 items-center border-b px-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggle}
          className="p-1.5"
        >
          <PanelLeft className="h-4 w-4" />
        </Button>
        {!isCollapsed && (
          <div className="ml-2 flex items-center space-x-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <BarChart3 className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-semibold">UrbanSense</span>
          </div>
        )}
      </div>
      <ScrollArea className="flex-1">
        <div className="space-y-1 p-2">
          {sidebarItems.map((item) => {
            const Icon = item.icon
            return (
              <Button
                key={item.id}
                variant={activeTab === item.id ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-start gap-2",
                  isCollapsed && "px-2"
                )}
                onClick={() => onTabChange(item.id)}
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                {!isCollapsed && <span>{item.label}</span>}
              </Button>
            )
          })}
        </div>
      </ScrollArea>
    </div>
  )
}