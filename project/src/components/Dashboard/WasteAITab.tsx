import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Separator } from '@/components/ui/separator'
import { Recycle, Brain, CheckCircle, Clock, AlertTriangle, Lightbulb, Trash2, Leaf } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/use-toast'
import { supabase } from '@/lib/supabase'
import { getAIResponse } from '@/lib/openai'
import { wasteReportSchema, type WasteReport } from '@/lib/schemas'
import { format } from 'date-fns'

interface WasteReportWithID extends WasteReport {
  id: string
  status: string
  ai_advice: string | null
  created_at: string
}

interface WasteSuggestion {
  category: string
  suggestion: string
  impact: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
}

export function WasteAITab() {
  const [formData, setFormData] = useState<WasteReport>({
    title: '',
    category: 'Other',
    description: '',
    address: '',
    city: ''
  })
  const [reports, setReports] = useState<WasteReportWithID[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [loading, setLoading] = useState(true)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [aiSuggestions, setAiSuggestions] = useState<WasteSuggestion[]>([])
  const [loadingSuggestions, setLoadingSuggestions] = useState(false)
  const [quickQuery, setQuickQuery] = useState('')
  const [quickResponse, setQuickResponse] = useState('')
  const [loadingQuickResponse, setLoadingQuickResponse] = useState(false)
  
  const { user } = useAuth()
  const { toast } = useToast()

  useEffect(() => {
    if (!user) return

    async function fetchReports() {
      try {
        const { data, error } = await supabase
          .from('waste_reports')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })

        if (error) throw error
        setReports(data || [])
      } catch (error) {
        console.error('Error fetching waste reports:', error)
        toast({
          title: 'Error',
          description: 'Failed to load waste reports',
          variant: 'destructive'
        })
      } finally {
        setLoading(false)
      }
    }

    fetchReports()
    generateGeneralSuggestions()
  }, [user])

  const generateGeneralSuggestions = async () => {
    setLoadingSuggestions(true)
    try {
      const systemPrompt = `You are a waste management expert for Indian cities. Provide 4 practical waste management suggestions that citizens can implement. For each suggestion, provide:
1. Category (e.g., "Household Segregation", "Community Initiative", "Recycling", "Composting")
2. Suggestion (actionable advice in 1-2 sentences)
3. Impact (environmental/community benefit in 1 sentence)
4. Difficulty (Easy/Medium/Hard)

Format as JSON array with objects containing: category, suggestion, impact, difficulty`

      const userContent = `Generate 4 diverse waste management suggestions for Indian urban households covering different aspects like segregation, recycling, composting, and community initiatives.`

      const response = await getAIResponse({
        system: systemPrompt,
        user: userContent,
        temperature: 0.7
      })

      try {
        const suggestions = JSON.parse(response)
        setAiSuggestions(suggestions)
      } catch (parseError) {
        // Fallback suggestions if JSON parsing fails
        setAiSuggestions([
          {
            category: "Household Segregation",
            suggestion: "Use separate bins for wet waste (kitchen scraps) and dry waste (paper, plastic). Label bins clearly for family members.",
            impact: "Reduces contamination and makes recycling 60% more efficient for municipal workers.",
            difficulty: "Easy"
          },
          {
            category: "Community Composting",
            suggestion: "Start a building-level composting system for organic waste. Use simple pit composting or tumbler bins.",
            impact: "Reduces organic waste by 40% and creates nutrient-rich soil for building gardens.",
            difficulty: "Medium"
          },
          {
            category: "E-Waste Management",
            suggestion: "Collect old electronics and donate to certified e-waste recyclers during monthly collection drives.",
            impact: "Prevents toxic materials from landfills and recovers valuable metals for reuse.",
            difficulty: "Easy"
          },
          {
            category: "Plastic Reduction",
            suggestion: "Replace single-use plastics with reusable alternatives and participate in plastic bottle return programs.",
            impact: "Reduces plastic waste by 30% and supports circular economy initiatives.",
            difficulty: "Easy"
          }
        ])
      }
    } catch (error) {
      console.error('Error generating suggestions:', error)
      toast({
        title: 'Error',
        description: 'Failed to generate AI suggestions',
        variant: 'destructive'
      })
    } finally {
      setLoadingSuggestions(false)
    }
  }

  const handleQuickQuery = async () => {
    if (!quickQuery.trim()) return

    setLoadingQuickResponse(true)
    try {
      const systemPrompt = `You are a waste management expert for Indian cities. Provide practical, actionable advice for waste-related questions. Keep responses concise (3-4 sentences) and focused on Indian urban contexts. Include specific steps or recommendations.`

      const response = await getAIResponse({
        system: systemPrompt,
        user: quickQuery,
        temperature: 0.4
      })

      setQuickResponse(response)
    } catch (error) {
      console.error('Error generating quick response:', error)
      setQuickResponse('Sorry, I could not generate a response at this time. Please try again.')
    } finally {
      setLoadingQuickResponse(false)
    }
  }


  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'bg-green-100 text-green-800'
      case 'Medium': return 'bg-yellow-100 text-yellow-800'
      case 'Hard': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Waste Management AI</h1>
        <p className="text-muted-foreground">
          Get smart recommendations for waste disposal and management
        </p>
      </div>

      {/* AI Quick Query */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            Ask AI About Waste Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex gap-2">
              <Input
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Ask anything about waste management (e.g., 'How to dispose of old batteries?')"
                onKeyPress={(e) => e.key === 'Enter' && handleQuickQuery()}
              />
              <Button onClick={handleQuickQuery} disabled={loadingQuickResponse || !quickQuery.trim()}>
                {loadingQuickResponse ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-transparent border-t-current" />
                ) : (
                  'Ask AI'
                )}
              </Button>
            </div>
            
            {quickResponse && (
              <Alert>
                <Lightbulb className="h-4 w-4" />
                <AlertDescription className="whitespace-pre-wrap">
                  {quickResponse}
                </AlertDescription>
              </Alert>
            )}
          </div>
        </CardContent>
      </Card>

      {/* AI Suggestions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5" />
            AI Waste Management Suggestions
          </CardTitle>
          <div className="flex justify-end">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={generateGeneralSuggestions}
              disabled={loadingSuggestions}
              className="gap-2"
            >
              {loadingSuggestions ? (
                <div className="h-3 w-3 animate-spin rounded-full border-2 border-transparent border-t-current" />
              ) : (
                <Brain className="h-3 w-3" />
              )}
              Refresh Suggestions
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loadingSuggestions ? (
            <div className="grid gap-4 md:grid-cols-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="p-4 border rounded-lg space-y-3">
                  <div className="h-4 w-32 bg-muted rounded animate-pulse" />
                  <div className="h-3 w-full bg-muted rounded animate-pulse" />
                  <div className="h-3 w-3/4 bg-muted rounded animate-pulse" />
                  <div className="h-6 w-16 bg-muted rounded animate-pulse" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {aiSuggestions.map((suggestion, index) => (
                <div key={index} className="p-4 border rounded-lg space-y-3 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <h4 className="font-semibold text-sm">{suggestion.category}</h4>
                    <Badge className={getDifficultyColor(suggestion.difficulty)}>
                      {suggestion.difficulty}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {suggestion.suggestion}
                  </p>
                  <div className="flex items-start gap-2">
                    <Leaf className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-green-700 leading-relaxed">
                      <strong>Impact:</strong> {suggestion.impact}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}