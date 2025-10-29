import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, AreaChart, Area } from 'recharts'
import { 
  FileText, 
  Cloud, 
  Recycle, 
  BarChart3, 
  Upload, 
  TrendingUp, 
  Clock, 
  MapPin,
  Wind,
  Thermometer,
  Activity,
  AlertTriangle,
  CheckCircle
} from 'lucide-react'
import { format } from 'date-fns'

interface RealTimeData {
  currentTime: string
  activeUsers: number
  systemStatus: 'operational' | 'maintenance' | 'issues'
  trafficVolume: number
  weatherTemp: number
  airQuality: {
    aqi: number
    status: string
    pm25: number
  }
  cityAlerts: Array<{
    id: string
    type: 'traffic' | 'weather' | 'air' | 'waste'
    message: string
    severity: 'low' | 'medium' | 'high'
    timestamp: string
  }>
  liveTrafficData: Array<{
    time: string
    volume: number
  }>
  todayStats: {
    totalQueries: number
    weatherChecks: number
    wasteReports: number
    peakTrafficHour: string
  }
}

export function OverviewTab() {
  const [realTimeData, setRealTimeData] = useState<RealTimeData>({
    currentTime: new Date().toLocaleTimeString(),
    activeUsers: 0,
    systemStatus: 'operational',
    trafficVolume: 0,
    weatherTemp: 0,
    airQuality: {
      aqi: 0,
      status: 'Good',
      pm25: 0
    },
    cityAlerts: [],
    liveTrafficData: [],
    todayStats: {
      totalQueries: 0,
      weatherChecks: 0,
      wasteReports: 0,
      peakTrafficHour: '18:00'
    }
  })

  // Simulate real-time data updates
  useEffect(() => {
    const updateRealTimeData = () => {
      const now = new Date()
      const hour = now.getHours()
      
      // Generate realistic traffic volume based on time of day
      const baseTraffic = 1000
      const rushHourMultiplier = (hour >= 7 && hour <= 10) || (hour >= 17 && hour <= 20) ? 2.5 : 1
      const randomVariation = 0.8 + Math.random() * 0.4
      const currentTrafficVolume = Math.floor(baseTraffic * rushHourMultiplier * randomVariation)

      // Generate weather data
      const baseTemp = 28
      const tempVariation = Math.sin((hour - 6) / 12 * Math.PI) * 8
      const currentTemp = baseTemp + tempVariation + (Math.random() - 0.5) * 3

      // Generate air quality data
      const baseAQI = 85
      const aqiVariation = Math.random() * 30 - 15
      const currentAQI = Math.max(20, Math.min(200, baseAQI + aqiVariation))
      
      const getAQIStatus = (aqi: number) => {
        if (aqi <= 50) return 'Good'
        if (aqi <= 100) return 'Moderate'
        if (aqi <= 150) return 'Unhealthy for Sensitive'
        return 'Unhealthy'
      }

      // Generate city alerts
      const alerts = [
        {
          id: '1',
          type: 'traffic' as const,
          message: 'Heavy congestion reported at Bandra-Kurla Complex',
          severity: 'high' as const,
          timestamp: new Date(now.getTime() - 15 * 60000).toISOString()
        },
        {
          id: '2',
          type: 'air' as const,
          message: 'PM2.5 levels elevated in South Mumbai',
          severity: 'medium' as const,
          timestamp: new Date(now.getTime() - 32 * 60000).toISOString()
        },
        {
          id: '3',
          type: 'weather' as const,
          message: 'Thunderstorm warning for next 2 hours',
          severity: 'medium' as const,
          timestamp: new Date(now.getTime() - 45 * 60000).toISOString()
        }
      ]

      // Generate live traffic chart data (last 12 hours)
      const liveTrafficData = Array.from({ length: 12 }, (_, i) => {
        const timeHour = (hour - 11 + i) % 24
        const timeHourPositive = timeHour < 0 ? timeHour + 24 : timeHour
        const rushMultiplier = (timeHourPositive >= 7 && timeHourPositive <= 10) || (timeHourPositive >= 17 && timeHourPositive <= 20) ? 2.2 : 1
        const volume = Math.floor(800 * rushMultiplier * (0.8 + Math.random() * 0.4))
        
        return {
          time: `${timeHourPositive.toString().padStart(2, '0')}:00`,
          volume
        }
      })

      setRealTimeData({
        currentTime: now.toLocaleTimeString(),
        activeUsers: 1247 + Math.floor(Math.random() * 100),
        systemStatus: 'operational',
        trafficVolume: currentTrafficVolume,
        weatherTemp: Math.round(currentTemp * 10) / 10,
        airQuality: {
          aqi: Math.round(currentAQI),
          status: getAQIStatus(currentAQI),
          pm25: Math.round(currentAQI * 0.6)
        },
        cityAlerts: alerts,
        liveTrafficData,
        todayStats: {
          totalQueries: 2847 + Math.floor(Math.random() * 50),
          weatherChecks: 1234 + Math.floor(Math.random() * 20),
          wasteReports: 89 + Math.floor(Math.random() * 5),
          peakTrafficHour: '18:30'
        }
      })
    }

    // Initial update
    updateRealTimeData()

    // Update every 30 seconds
    const interval = setInterval(updateRealTimeData, 30000)

    // Update time every second
    const timeInterval = setInterval(() => {
      setRealTimeData(prev => ({
        ...prev,
        currentTime: new Date().toLocaleTimeString()
      }))
    }, 1000)

    return () => {
      clearInterval(interval)
      clearInterval(timeInterval)
    }
  }, [])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'operational': return 'text-green-600'
      case 'maintenance': return 'text-yellow-600'
      case 'issues': return 'text-red-600'
      default: return 'text-gray-600'
    }
  }

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'traffic': return BarChart3
      case 'weather': return Cloud
      case 'air': return Wind
      case 'waste': return Recycle
      default: return AlertTriangle
    }
  }

  const getAlertColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'border-red-200 bg-red-50'
      case 'medium': return 'border-yellow-200 bg-yellow-50'
      case 'low': return 'border-blue-200 bg-blue-50'
      default: return 'border-gray-200 bg-gray-50'
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard Overview</h1>
          <p className="text-muted-foreground">
            Real-time city data analytics and monitoring
          </p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold font-mono">{realTimeData.currentTime}</p>
          <p className="text-sm text-muted-foreground">Live Updates</p>
        </div>
      </div>

      {/* System Status */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-green-500 animate-pulse" />
                <span className="font-medium">System Status</span>
              </div>
              <Badge variant="secondary" className={getStatusColor(realTimeData.systemStatus)}>
                {realTimeData.systemStatus.toUpperCase()}
              </Badge>
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span>{realTimeData.activeUsers.toLocaleString()} active users</span>
              <span>Last updated: {format(new Date(), 'HH:mm:ss')}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Real-time Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Live Traffic Volume</CardTitle>
            <BarChart3 className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{realTimeData.trafficVolume.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Vehicles per hour
            </p>
            <div className="mt-2">
              <Progress value={(realTimeData.trafficVolume / 3000) * 100} className="h-2" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Temperature</CardTitle>
            <Thermometer className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{realTimeData.weatherTemp.toFixed(1)}°C</div>
            <p className="text-xs text-muted-foreground">
              Mumbai weather
            </p>
            <div className="mt-2 flex items-center gap-1">
              <div className="h-2 w-2 rounded-full bg-green-500" />
              <span className="text-xs text-muted-foreground">Normal range</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Air Quality Index</CardTitle>
            <Wind className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{realTimeData.airQuality.aqi}</div>
            <p className="text-xs text-muted-foreground">
              {realTimeData.airQuality.status}
            </p>
            <div className="mt-2">
              <Progress 
                value={(realTimeData.airQuality.aqi / 200) * 100} 
                className="h-2"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Queries</CardTitle>
            <Activity className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{realTimeData.todayStats.totalQueries.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              API requests today
            </p>
            <div className="mt-2 flex items-center gap-1">
              <TrendingUp className="h-3 w-3 text-green-500" />
              <span className="text-xs text-green-600">+12% from yesterday</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Live Traffic Chart */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Live Traffic Volume (Last 12 Hours)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={realTimeData.liveTrafficData}>
                  <XAxis dataKey="time" />
                  <YAxis tickFormatter={(value) => `${(value / 1000).toFixed(1)}K`} />
                  <Area 
                    type="monotone" 
                    dataKey="volume" 
                    stroke="#3B82F6" 
                    fill="#3B82F6" 
                    fillOpacity={0.2} 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Today's Activity Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Cloud className="h-4 w-4 text-blue-500" />
                  <span className="text-sm">Weather Checks</span>
                </div>
                <span className="font-semibold">{realTimeData.todayStats.weatherChecks}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Recycle className="h-4 w-4 text-green-500" />
                  <span className="text-sm">Waste Reports</span>
                </div>
                <span className="font-semibold">{realTimeData.todayStats.wasteReports}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-orange-500" />
                  <span className="text-sm">Peak Traffic Hour</span>
                </div>
                <span className="font-semibold">{realTimeData.todayStats.peakTrafficHour}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-purple-500" />
                  <span className="text-sm">Total API Calls</span>
                </div>
                <span className="font-semibold">{realTimeData.todayStats.totalQueries}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* City Alerts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Live City Alerts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {realTimeData.cityAlerts.map((alert) => {
              const AlertIcon = getAlertIcon(alert.type)
              return (
                <div 
                  key={alert.id} 
                  className={`p-3 rounded-lg border ${getAlertColor(alert.severity)}`}
                >
                  <div className="flex items-start gap-3">
                    <AlertIcon className="h-4 w-4 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">{alert.message}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(alert.timestamp), 'HH:mm')} • {alert.type} alert
                      </p>
                    </div>
                    <Badge 
                      variant={alert.severity === 'high' ? 'destructive' : 'secondary'}
                      className="text-xs"
                    >
                      {alert.severity}
                    </Badge>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats Grid */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Current Air Quality</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">{realTimeData.airQuality.aqi}</p>
                <p className="text-sm text-muted-foreground">{realTimeData.airQuality.status}</p>
              </div>
              <div className="text-right">
                <p className="text-sm">PM2.5: {realTimeData.airQuality.pm25} µg/m³</p>
                <div className="flex items-center gap-1 mt-1">
                  {realTimeData.airQuality.aqi <= 100 ? (
                    <CheckCircle className="h-3 w-3 text-green-500" />
                  ) : (
                    <AlertTriangle className="h-3 w-3 text-yellow-500" />
                  )}
                  <span className="text-xs text-muted-foreground">Live reading</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">System Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm">API Response Time</span>
                <span className="text-sm font-medium">245ms</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Database Load</span>
                <span className="text-sm font-medium">23%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Uptime</span>
                <span className="text-sm font-medium">99.9%</span>
              </div>
              <Progress value={23} className="h-2" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Data Coverage</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm">Mumbai</span>
                <Badge variant="default">Live</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Delhi</span>
                <Badge variant="default">Live</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Bangalore</span>
                <Badge variant="default">Live</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Pune</span>
                <Badge variant="default">Live</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}