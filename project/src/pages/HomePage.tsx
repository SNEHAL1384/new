import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { BarChart3, Cloud, Recycle, Wind, Upload, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'

export function HomePage() {
  const features = [
    {
      icon: BarChart3,
      title: 'Traffic Analytics',
      description: 'Upload Excel files and get AI-powered insights on city traffic patterns'
    },
    {
      icon: Cloud,
      title: 'Weather Monitoring',
      description: 'Real-time weather data with intelligent forecasting and recommendations'
    },
    {
      icon: Recycle,
      title: 'Waste Management AI',
      description: 'Smart waste categorization and disposal recommendations'
    },
    {
      icon: Wind,
      title: 'Air Quality Tracking',
      description: 'Monitor air pollution levels with health advisories'
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <BarChart3 className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold">UrbanSense</span>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" asChild>
                <Link to="/auth/login">Login</Link>
              </Button>
              <Button asChild>
                <Link to="/auth/register">Get Started</Link>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20">
        <div className="container mx-auto px-6 text-center">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-5xl font-bold tracking-tight mb-6 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Smart City Data Analytics Platform
            </h1>
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              Analyze traffic Excel data, monitor weather conditions, track air quality, 
              and get AI-powered waste management recommendations for your city
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="gap-2" asChild>
                <Link to="/auth/register">
                  <TrendingUp className="h-5 w-5" />
                  Start Analyzing
                </Link>
              </Button>
              <Button variant="outline" size="lg" className="gap-2" asChild>
                <Link to="/auth/login">
                  <Upload className="h-5 w-5" />
                  Upload Data
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Comprehensive Urban Analysis</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Everything you need to understand and improve your city's infrastructure
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="border-0 shadow-md hover:shadow-lg transition-shadow duration-300">
                <CardContent className="p-6 text-center">
                  <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-blue-600 to-indigo-600">
        <div className="container mx-auto px-6 text-center">
          <div className="max-w-2xl mx-auto text-white">
            <h2 className="text-3xl font-bold mb-4">Ready to Transform Your City Data?</h2>
            <p className="text-blue-100 mb-8">
              Join city planners and analysts using UrbanSense to make data-driven decisions
            </p>
            <Button size="lg" variant="secondary" className="gap-2" asChild>
              <Link to="/auth/register">
                <Upload className="h-5 w-5" />
                Start Free Today
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}