import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Wind, MapPin, Brain, AlertTriangle, CheckCircle } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import { getAIResponse } from '@/lib/openai'

interface AirQualityData {
  current: {
    pm25: number
    pm10: number
    no2: number
    o3: number
    aqi: number
    status: string
  }
  forecast: Array<{
    hour: number
    pm25: number
    aqi: number
  }>
}

export function AirQualityTab() {
  const [city, setCity] = useState('')
  const [airQualityData, setAirQualityData] = useState<AirQualityData | null>(null)
  const [aiSummary, setAiSummary] = useState('')
  const [loading, setLoading] = useState(false)
  const [generatingAI, setGeneratingAI] = useState(false)
  const { user } = useAuth()
  const { toast } = useToast()

  const getAQIStatus = (aqi: number) => {
    if (aqi <= 50) return { status: 'Good', color: 'text-green-600', icon: CheckCircle }
    if (aqi <= 100) return { status: 'Moderate', color: 'text-yellow-600', icon: AlertTriangle }
    if (aqi <= 150) return { status: 'Unhealthy for Sensitive', color: 'text-orange-600', icon: AlertTriangle }
    if (aqi <= 200) return { status: 'Unhealthy', color: 'text-red-600', icon: AlertTriangle }
    return { status: 'Very Unhealthy', color: 'text-purple-600', icon: AlertTriangle }
  }

  const fetchAirQuality = async () => {
    if (!city.trim()) return

    setLoading(true)
    try {
      // Simulate fetching from Open-Meteo Air Quality API
      const mockAirQualityData: AirQualityData = {
        current: {
          pm25: 35 + Math.random() * 30,
          pm10: 45 + Math.random() * 40,
          no2: 25 + Math.random() * 20,
          o3: 80 + Math.random() * 40,
          aqi: 75 + Math.random() * 50,
          status: 'Moderate'
        },
        forecast: Array.from({ length: 24 }, (_, i) => ({
          hour: i,
          pm25: 30 + Math.sin(i / 6) * 15 + Math.random() * 10,
          aqi: 70 + Math.sin(i / 6) * 20 + Math.random() * 15
        }))
      }

      setAirQualityData(mockAirQualityData)

      // Save to database
      await supabase.from('air_quality_logs').insert({
        user_id: user?.id,
        city: city,
        source: 'Open-Meteo',
        raw: mockAirQualityData,
        lat: null,
        lon: null
      })

      toast({
        title: 'Air quality data loaded',
        description: `Current conditions for ${city}`
      })
    } catch (error) {
      console.error('Error fetching air quality:', error)
      toast({
        title: 'Error',
        description: 'Failed to fetch air quality data',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const generateHealthAdvice = async () => {
    if (!airQualityData) return

    setGeneratingAI(true)
    try {
      const systemPrompt = `You are an air quality health advisor for Indian cities. Provide concise health guidance based on current air quality data. Include advice for sensitive groups (children, elderly, asthmatics), indoor/outdoor activity recommendations, and protective measures. Keep it practical and actionable.`
      
      const userContent = `Air Quality Data for ${city}:
PM2.5: ${airQualityData.current.pm25.toFixed(1)} µg/m³
PM10: ${airQualityData.current.pm10.toFixed(1)} µg/m³
NO2: ${airQualityData.current.no2.toFixed(1)} µg/m³
O3: ${airQualityData.current.o3.toFixed(1)} µg/m³
AQI: ${airQualityData.current.aqi.toFixed(0)}

Provide health recommendations and protective measures.`

      const summary = await getAIResponse({
        system: systemPrompt,
        user: userContent,
        temperature: 0.3
      })

      setAiSummary(summary)
      
      // Update the latest air quality log with AI summary
      await supabase
        .from('air_quality_logs')
        .update({ ai_summary: summary })
        .eq('user_id', user?.id)
        .eq('city', city)
        .order('created_at', { ascending: false })
        .limit(1)

      toast({
        title: 'Health advice generated',
        description: 'AI analysis complete'
      })
    } catch (error) {
      console.error('Error generating health advice:', error)
      toast({
        title: 'Error',
        description: 'Failed to generate health advice',
        variant: 'destructive'
      })
    } finally {
      setGeneratingAI(false)
    }
  }

  const aqiStatus = airQualityData ? getAQIStatus(airQualityData.current.aqi) : null

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Air Quality Monitoring</h1>
        <p className="text-muted-foreground">
          Track air pollution levels and get health recommendations
        </p>
      </div>

      {/* City Input */}
      <Card>
        <CardHeader>
          <CardTitle>Air Quality Location</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1 space-y-2">
              <Label htmlFor="city">City Name</Label>
              <Input
                id="city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Enter city name (e.g., Mumbai, Delhi)"
              />
            </div>
            <div className="flex items-end">
              <Button onClick={fetchAirQuality} disabled={loading} className="gap-2">
                {loading ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-transparent border-t-current" />
                ) : (
                  <Wind className="h-4 w-4" />
                )}
                Check Air Quality
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {airQualityData && (
        <>
          {/* Current AQI Status */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold mb-2">{city} Air Quality</h3>
                  <div className="flex items-center gap-2">
                    {aqiStatus && (
                      <>
                        <aqiStatus.icon className={`h-5 w-5 ${aqiStatus.color}`} />
                        <span className={`font-medium ${aqiStatus.color}`}>
                          {aqiStatus.status}
                        </span>
                        <span className="text-muted-foreground">
                          (AQI: {airQualityData.current.aqi.toFixed(0)})
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <Button onClick={generateHealthAdvice} disabled={generatingAI} className="gap-2">
                  {generatingAI ? (
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-transparent border-t-current" />
                  ) : (
                    <Brain className="h-4 w-4" />
                  )}
                  Health Advice
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Pollutant Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">PM2.5</CardTitle>
                <Wind className="h-4 w-4 text-red-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{airQualityData.current.pm25.toFixed(1)}</div>
                <p className="text-xs text-muted-foreground">µg/m³</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">PM10</CardTitle>
                <Wind className="h-4 w-4 text-orange-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{airQualityData.current.pm10.toFixed(1)}</div>
                <p className="text-xs text-muted-foreground">µg/m³</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">NO₂</CardTitle>
                <Wind className="h-4 w-4 text-yellow-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{airQualityData.current.no2.toFixed(1)}</div>
                <p className="text-xs text-muted-foreground">µg/m³</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">O₃</CardTitle>
                <Wind className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{airQualityData.current.o3.toFixed(1)}</div>
                <p className="text-xs text-muted-foreground">µg/m³</p>
              </CardContent>
            </Card>
          </div>

          {/* PM2.5 Forecast Chart */}
          <Card>
            <CardHeader>
              <CardTitle>24-Hour PM2.5 Forecast</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={airQualityData.forecast}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="hour" />
                    <YAxis />
                    <Tooltip />
                    <Line 
                      type="monotone" 
                      dataKey="pm25" 
                      stroke="#EF4444" 
                      strokeWidth={2}
                      dot={{ fill: '#EF4444', strokeWidth: 2, r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* AI Health Advice */}
          {aiSummary && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5" />
                  Health Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="prose prose-sm max-w-none">
                  <div className="whitespace-pre-wrap text-sm leading-relaxed bg-muted/30 p-4 rounded-lg">
                    {aiSummary}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  )
}