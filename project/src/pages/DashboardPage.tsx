import { useState } from 'react'
import { Sidebar } from '@/components/Layout/Sidebar'
import { TopBar } from '@/components/Layout/TopBar'
import { OverviewTab } from '@/components/Dashboard/OverviewTab'
import { TrafficAnalyticsTab } from '@/components/Dashboard/TrafficAnalyticsTab'
import { WeatherTab } from '@/components/Dashboard/WeatherTab'
import { WasteAITab } from '@/components/Dashboard/WasteAITab'
import { AirQualityTab } from '@/components/Dashboard/AirQualityTab'
import { SettingsTab } from '@/components/Dashboard/SettingsTab'

export function DashboardPage() {
  const [activeTab, setActiveTab] = useState('overview')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewTab />
      case 'traffic':
        return <TrafficAnalyticsTab />
      case 'weather':
        return <WeatherTab />
      case 'waste':
        return <WasteAITab />
      case 'air-quality':
        return <AirQualityTab />
      case 'settings':
        return <SettingsTab />
      default:
        return <OverviewTab />
    }
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        isCollapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar />
        
        <main className="flex-1 overflow-auto">
          <div className="p-6">
            {renderActiveTab()}
          </div>
        </main>
      </div>
    </div>
  )
}