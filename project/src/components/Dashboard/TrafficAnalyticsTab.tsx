import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell } from 'recharts'
import { BarChart3, Brain, TrendingUp, MapPin, Clock, Car } from 'lucide-react'

// Static traffic data for different cities
const cityTrafficData = {
  mumbai: {
    name: 'Mumbai',
    totalVehicles: 125420,
    peakHour: '18:00',
    dominantType: 'car',
    byVehicleType: [
      { vehicle_type: 'car', count: 45680, percentage: 36.4 },
      { vehicle_type: 'bike', count: 38920, percentage: 31.0 },
      { vehicle_type: 'auto', count: 18750, percentage: 15.0 },
      { vehicle_type: 'bus', count: 12540, percentage: 10.0 },
      { vehicle_type: 'truck', count: 9530, percentage: 7.6 }
    ],
    topLocations: [
      { location: 'Bandra-Kurla Complex', count: 8420 },
      { location: 'Andheri East Junction', count: 7890 },
      { location: 'Powai Circle', count: 6750 },
      { location: 'Goregaon Highway', count: 6230 },
      { location: 'Malad Link Road', count: 5680 }
    ],
    hourlyPattern: [
      { hour: 0, count: 1200 }, { hour: 1, count: 800 }, { hour: 2, count: 600 },
      { hour: 3, count: 500 }, { hour: 4, count: 700 }, { hour: 5, count: 1500 },
      { hour: 6, count: 3200 }, { hour: 7, count: 5800 }, { hour: 8, count: 8900 },
      { hour: 9, count: 7200 }, { hour: 10, count: 5400 }, { hour: 11, count: 4800 },
      { hour: 12, count: 5200 }, { hour: 13, count: 4900 }, { hour: 14, count: 4600 },
      { hour: 15, count: 5100 }, { hour: 16, count: 6800 }, { hour: 17, count: 8200 },
      { hour: 18, count: 9500 }, { hour: 19, count: 8800 }, { hour: 20, count: 6900 },
      { hour: 21, count: 4200 }, { hour: 22, count: 2800 }, { hour: 23, count: 1800 }
    ],
    insights: `**Mumbai Traffic Analysis - Key Insights**

• **Peak Congestion**: Evening rush (6-7 PM) shows 15% higher volume than morning peak, indicating staggered office timings needed
• **Vehicle Mix**: Cars (36%) and bikes (31%) dominate - prioritize dedicated bike lanes on major corridors
• **Critical Bottlenecks**: BKC and Andheri East handle 13% of total traffic - implement adaptive signal timing
• **Off-Peak Opportunity**: 11 PM-5 AM shows 85% lower volume - schedule heavy vehicle movement during these hours
• **Infrastructure Priority**: Malad Link Road needs capacity expansion - current volume exceeds design limits
• **Signal Optimization**: Implement AI-based traffic signals at top 5 locations to reduce wait times by 20-25%
• **Public Transport**: Increase bus frequency during 7-9 AM and 6-8 PM to reduce private vehicle dependency`
  },
  delhi: {
    name: 'Delhi',
    totalVehicles: 156780,
    peakHour: '17:30',
    dominantType: 'car',
    byVehicleType: [
      { vehicle_type: 'car', count: 62710, percentage: 40.0 },
      { vehicle_type: 'bike', count: 47034, percentage: 30.0 },
      { vehicle_type: 'auto', count: 18813, percentage: 12.0 },
      { vehicle_type: 'bus', count: 15678, percentage: 10.0 },
      { vehicle_type: 'truck', count: 12545, percentage: 8.0 }
    ],
    topLocations: [
      { location: 'Connaught Place', count: 9240 },
      { location: 'ITO Junction', count: 8650 },
      { location: 'Rajouri Garden', count: 7890 },
      { location: 'Lajpat Nagar', count: 7320 },
      { location: 'Karol Bagh', count: 6980 }
    ],
    hourlyPattern: [
      { hour: 0, count: 1400 }, { hour: 1, count: 900 }, { hour: 2, count: 700 },
      { hour: 3, count: 600 }, { hour: 4, count: 800 }, { hour: 5, count: 1800 },
      { hour: 6, count: 3800 }, { hour: 7, count: 6200 }, { hour: 8, count: 9800 },
      { hour: 9, count: 8100 }, { hour: 10, count: 6200 }, { hour: 11, count: 5600 },
      { hour: 12, count: 6000 }, { hour: 13, count: 5700 }, { hour: 14, count: 5300 },
      { hour: 15, count: 5800 }, { hour: 16, count: 7400 }, { hour: 17, count: 9200 },
      { hour: 18, count: 10500 }, { hour: 19, count: 9600 }, { hour: 20, count: 7800 },
      { hour: 21, count: 5200 }, { hour: 22, count: 3400 }, { hour: 23, count: 2100 }
    ],
    insights: `**Delhi Traffic Analysis - Key Insights**

• **Severe Evening Congestion**: 5:30-7 PM peak requires immediate intervention - consider odd-even policy expansion
• **High Car Dependency**: 40% car usage vs national average of 35% - strengthen metro connectivity to reduce private vehicles
• **Central Delhi Overload**: CP and ITO handle 11% of city traffic - create alternate routes via Ring Road
• **Air Quality Impact**: High vehicle density correlates with PM2.5 spikes - promote electric vehicle adoption
• **Metro Integration**: Improve last-mile connectivity at Rajouri Garden and Karol Bagh metro stations
• **Freight Management**: Restrict truck movement during 7-10 AM and 5-8 PM to reduce congestion by 12%
• **Smart Signals**: Deploy AI traffic management at top 10 junctions - potential 30% reduction in wait times`
  },
  bangalore: {
    name: 'Bangalore',
    totalVehicles: 98650,
    peakHour: '19:00',
    dominantType: 'bike',
    byVehicleType: [
      { vehicle_type: 'bike', count: 39460, percentage: 40.0 },
      { vehicle_type: 'car', count: 29595, percentage: 30.0 },
      { vehicle_type: 'auto', count: 14798, percentage: 15.0 },
      { vehicle_type: 'bus', count: 9865, percentage: 10.0 },
      { vehicle_type: 'truck', count: 4932, percentage: 5.0 }
    ],
    topLocations: [
      { location: 'Electronic City', count: 7890 },
      { location: 'Whitefield Main Road', count: 7320 },
      { location: 'Koramangala', count: 6850 },
      { location: 'Indiranagar', count: 6420 },
      { location: 'Marathahalli', count: 5980 }
    ],
    hourlyPattern: [
      { hour: 0, count: 980 }, { hour: 1, count: 650 }, { hour: 2, count: 480 },
      { hour: 3, count: 420 }, { hour: 4, count: 580 }, { hour: 5, count: 1200 },
      { hour: 6, count: 2800 }, { hour: 7, count: 4900 }, { hour: 8, count: 7200 },
      { hour: 9, count: 6800 }, { hour: 10, count: 5200 }, { hour: 11, count: 4600 },
      { hour: 12, count: 4800 }, { hour: 13, count: 4500 }, { hour: 14, count: 4200 },
      { hour: 15, count: 4700 }, { hour: 16, count: 6100 }, { hour: 17, count: 7800 },
      { hour: 18, count: 8900 }, { hour: 19, count: 9200 }, { hour: 20, count: 7600 },
      { hour: 21, count: 5400 }, { hour: 22, count: 3200 }, { hour: 23, count: 1800 }
    ],
    insights: `**Bangalore Traffic Analysis - Key Insights**

• **Two-Wheeler Dominance**: 40% bike usage reflects IT workforce preferences - expand dedicated bike lanes on ORR
• **Tech Corridor Congestion**: Electronic City and Whitefield show 16% of total volume - stagger IT company timings
• **Late Evening Peak**: 7 PM peak indicates flexible work hours - optimize signal timing for extended rush period
• **Metro Gaps**: Koramangala and Indiranagar lack metro access - prioritize Phase 3 metro extension
• **Outer Ring Road**: Critical bottleneck handling 35% traffic - implement dynamic lane management
• **Rain Impact**: Monsoon reduces bike usage by 25% - improve bus frequency during rainy season
• **Weekend Patterns**: Malls and pubs create secondary peaks - coordinate with venue management for traffic flow`
  },
  pune: {
    name: 'Pune',
    totalVehicles: 87340,
    peakHour: '18:30',
    dominantType: 'bike',
    byVehicleType: [
      { vehicle_type: 'bike', count: 34936, percentage: 40.0 },
      { vehicle_type: 'car', count: 26202, percentage: 30.0 },
      { vehicle_type: 'auto', count: 13101, percentage: 15.0 },
      { vehicle_type: 'bus', count: 8734, percentage: 10.0 },
      { vehicle_type: 'truck', count: 4367, percentage: 5.0 }
    ],
    topLocations: [
      { location: 'Hinjewadi IT Park', count: 6890 },
      { location: 'Kothrud Depot', count: 6120 },
      { location: 'Shivaji Nagar', count: 5780 },
      { location: 'Wakad Bridge', count: 5340 },
      { location: 'Baner Road', count: 4920 }
    ],
    hourlyPattern: [
      { hour: 0, count: 870 }, { hour: 1, count: 580 }, { hour: 2, count: 430 },
      { hour: 3, count: 380 }, { hour: 4, count: 520 }, { hour: 5, count: 1100 },
      { hour: 6, count: 2500 }, { hour: 7, count: 4300 }, { hour: 8, count: 6800 },
      { hour: 9, count: 6200 }, { hour: 10, count: 4800 }, { hour: 11, count: 4200 },
      { hour: 12, count: 4400 }, { hour: 13, count: 4100 }, { hour: 14, count: 3900 },
      { hour: 15, count: 4300 }, { hour: 16, count: 5600 }, { hour: 17, count: 7200 },
      { hour: 18, count: 8100 }, { hour: 19, count: 8400 }, { hour: 20, count: 6900 },
      { hour: 21, count: 4800 }, { hour: 22, count: 2900 }, { hour: 23, count: 1600 }
    ],
    insights: `**Pune Traffic Analysis - Key Insights**

• **IT Hub Concentration**: Hinjewadi generates 8% of city traffic - implement dedicated IT shuttle services
• **Two-Wheeler City**: 40% bike usage requires protected lanes on Baner-Wakad corridor
• **Bridge Bottlenecks**: Wakad Bridge creates 15-minute delays during peak - consider flyover expansion
• **University Area**: Kothrud shows mixed traffic patterns due to student population - time-based restrictions needed
• **Monsoon Preparedness**: Underpasses flood during heavy rain - improve drainage at 5 critical points
• **Weekend IT Traffic**: Saturday shows 60% of weekday volume due to IT work culture - adjust weekend bus schedules
• **Ring Road Completion**: Outer ring road will reduce inner city traffic by estimated 25% - fast-track construction`
  }
}

const COLORS = ['#3B82F6', '#14B8A6', '#F59E0B', '#EF4444', '#8B5CF6']

export function TrafficAnalyticsTab() {
  const [selectedCity, setSelectedCity] = useState<keyof typeof cityTrafficData>('mumbai')
  const [showInsights, setShowInsights] = useState(false)

  const currentData = cityTrafficData[selectedCity]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Traffic Analytics</h1>
          <p className="text-muted-foreground">
            Real-time traffic analysis for major Indian cities
          </p>
        </div>
        
        <Button 
          onClick={() => setShowInsights(!showInsights)} 
          className="gap-2"
          variant={showInsights ? "default" : "outline"}
        >
          <Brain className="h-4 w-4" />
          {showInsights ? 'Hide' : 'Show'} AI Insights
        </Button>
      </div>

      {/* City Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Select City
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={selectedCity} onValueChange={(value) => setSelectedCity(value as keyof typeof cityTrafficData)}>
            <SelectTrigger className="w-64">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="mumbai">Mumbai</SelectItem>
              <SelectItem value="delhi">Delhi</SelectItem>
              <SelectItem value="bangalore">Bangalore</SelectItem>
              <SelectItem value="pune">Pune</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Summary Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Vehicles</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{currentData.totalVehicles.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Daily traffic volume
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Peak Hour</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{currentData.peakHour}</div>
            <p className="text-xs text-muted-foreground">
              Highest traffic volume
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Location</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{currentData.topLocations[0].location.split(' ')[0]}</div>
            <p className="text-xs text-muted-foreground">
              {currentData.topLocations[0].count.toLocaleString()} vehicles
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Dominant Type</CardTitle>
            <Car className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold capitalize">{currentData.dominantType}</div>
            <p className="text-xs text-muted-foreground">
              {currentData.byVehicleType[0].percentage}% of traffic
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Hourly Traffic Pattern</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={currentData.hourlyPattern}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="hour" 
                    tickFormatter={(hour) => `${hour}:00`}
                  />
                  <YAxis tickFormatter={(value) => `${(value / 1000).toFixed(1)}K`} />
                  <Tooltip 
                    formatter={(value: number) => [value.toLocaleString(), 'Vehicles']}
                    labelFormatter={(hour) => `${hour}:00`}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="count" 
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
            <CardTitle>Vehicle Type Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={currentData.byVehicleType}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="count"
                    label={({ vehicle_type, percentage }) => `${vehicle_type} (${percentage}%)`}
                  >
                    {currentData.byVehicleType.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => [value.toLocaleString(), 'Vehicles']} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Vehicle Type Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Vehicle Type Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={currentData.byVehicleType}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="vehicle_type" />
                <YAxis tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`} />
                <Tooltip formatter={(value: number) => [value.toLocaleString(), 'Vehicles']} />
                <Bar dataKey="count" fill="#14B8A6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Top Locations */}
      <Card>
        <CardHeader>
          <CardTitle>Top Traffic Locations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {currentData.topLocations.map((location, index) => (
              <div key={location.location} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium">
                    {index + 1}
                  </div>
                  <span className="font-medium">{location.location}</span>
                </div>
                <Badge variant="secondary">{location.count.toLocaleString()} vehicles</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* AI Insights */}
      {showInsights && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5" />
              AI Traffic Insights - {currentData.name}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm max-w-none">
              <div className="whitespace-pre-wrap text-sm leading-relaxed bg-muted/30 p-4 rounded-lg">
                {currentData.insights}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}