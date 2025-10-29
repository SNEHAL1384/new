import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { FileUploader } from '@/components/FileUploader'
import { ColumnMapper } from '@/components/ColumnMapper'
import { DataPreviewTable } from '@/components/DataPreviewTable'
import { Progress } from '@/components/ui/progress'
import { CheckCircle, Upload, Settings, Eye } from 'lucide-react'
import { parseExcelFile } from '@/lib/fileParser'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/use-toast'

interface UploadDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onComplete: () => void
}

type Step = 'upload' | 'mapping' | 'preview' | 'processing' | 'complete'

export function UploadDialog({ open, onOpenChange, onComplete }: UploadDialogProps) {
  const [step, setStep] = useState<Step>('upload')
  const [file, setFile] = useState<File | null>(null)
  const [parsedData, setParsedData] = useState<any[]>([])
  const [columnMapping, setColumnMapping] = useState<Record<string, string>>({})
  const [processing, setProcessing] = useState(false)
  const { user } = useAuth()
  const { toast } = useToast()

  const handleFileUpload = async (uploadedFile: File) => {
    setFile(uploadedFile)
    try {
      const { data, detectedMapping } = await parseExcelFile(uploadedFile)
      setParsedData(data)
      setColumnMapping(detectedMapping)
      setStep('mapping')
    } catch (error) {
      console.error('Parse error:', error)
      toast({
        title: 'Parse Error',
        description: 'Failed to parse the uploaded file',
        variant: 'destructive'
      })
    }
  }

  const handleMappingConfirm = () => {
    setStep('preview')
  }

  const handleProcessData = async () => {
    if (!file || !user) return

    setProcessing(true)
    setStep('processing')
    
    try {
      // Upload file to Supabase Storage
      const fileExt = file.name.split('.').pop()
      const fileName = `${user.id}/${Date.now()}.${fileExt}`
      
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('uploads')
        .upload(fileName, file)

      if (uploadError) throw uploadError

      const { data: urlData } = supabase.storage
        .from('uploads')
        .getPublicUrl(fileName)

      // Create upload record
      const { data: uploadRecord, error: recordError } = await supabase
        .from('uploads')
        .insert({
          user_id: user.id,
          filename: file.name,
          file_url: urlData.publicUrl,
          file_type: fileExt || 'unknown',
          rows_count: parsedData.length,
          status: 'processed'
        })
        .select()
        .single()

      if (recordError) throw recordError

      // Process traffic metrics
      const summary = processTrafficMetrics(parsedData)
      
      await supabase
        .from('traffic_metrics')
        .insert({
          upload_id: uploadRecord.id,
          summary: summary
        })

      setStep('complete')
      toast({
        title: 'Upload successful',
        description: `Processed ${parsedData.length} rows of traffic data`
      })

      setTimeout(() => {
        onComplete()
        resetDialog()
      }, 2000)
    } catch (error) {
      console.error('Processing error:', error)
      toast({
        title: 'Processing Error',
        description: 'Failed to process the uploaded data',
        variant: 'destructive'
      })
      setStep('preview')
    } finally {
      setProcessing(false)
    }
  }

  const processTrafficMetrics = (data: any[]) => {
    const totalVehicles = data.reduce((sum, row) => sum + (row.count || 0), 0)
    
    const byVehicleType = data.reduce((acc, row) => {
      const type = row.vehicle_type || 'other'
      acc[type] = (acc[type] || 0) + (row.count || 0)
      return acc
    }, {} as Record<string, number>)

    const byLocation = data.reduce((acc, row) => {
      const location = row.location || 'Unknown'
      acc[location] = (acc[location] || 0) + (row.count || 0)
      return acc
    }, {} as Record<string, number>)

    const topLocations = Object.entries(byLocation)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([location, count]) => ({ location, count }))

    const hourlyPattern = data.reduce((acc, row) => {
      if (row.timestamp) {
        const hour = new Date(row.timestamp).getHours()
        acc[hour] = (acc[hour] || 0) + (row.count || 0)
      }
      return acc
    }, {} as Record<number, number>)

    const peakHour = Object.entries(hourlyPattern)
      .sort(([,a], [,b]) => b - a)[0]?.[0] || 'N/A'

    return {
      totalVehicles,
      byVehicleType,
      topLocations,
      hourlyPattern,
      peakHour: peakHour !== 'N/A' ? `${peakHour}:00` : 'N/A',
      processedAt: new Date().toISOString()
    }
  }

  const resetDialog = () => {
    setStep('upload')
    setFile(null)
    setParsedData([])
    setColumnMapping({})
    setProcessing(false)
  }

  const getStepProgress = () => {
    switch (step) {
      case 'upload': return 0
      case 'mapping': return 25
      case 'preview': return 50
      case 'processing': return 75
      case 'complete': return 100
      default: return 0
    }
  }

  return (
    <Dialog open={open} onOpenChange={(open) => {
      onOpenChange(open)
      if (!open) resetDialog()
    }}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Upload Traffic Data
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Progress */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Progress</span>
              <span>{getStepProgress()}%</span>
            </div>
            <Progress value={getStepProgress()} className="w-full" />
          </div>

          {/* Step Content */}
          {step === 'upload' && (
            <FileUploader 
              onFileUpload={handleFileUpload}
              accept={{
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
                'text/csv': ['.csv']
              }}
            />
          )}

          {step === 'mapping' && (
            <div className="space-y-4">
              <ColumnMapper
                detectedColumns={Object.keys(parsedData[0] || {})}
                mapping={columnMapping}
                onMappingChange={setColumnMapping}
              />
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setStep('upload')}>
                  Back
                </Button>
                <Button onClick={handleMappingConfirm} className="gap-2">
                  <Eye className="h-4 w-4" />
                  Preview Data
                </Button>
              </div>
            </div>
          )}

          {step === 'preview' && (
            <div className="space-y-4">
              <DataPreviewTable 
                data={parsedData.slice(0, 100)} 
                mapping={columnMapping}
              />
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setStep('mapping')}>
                  Back
                </Button>
                <Button onClick={handleProcessData} className="gap-2">
                  <CheckCircle className="h-4 w-4" />
                  Process Data
                </Button>
              </div>
            </div>
          )}

          {step === 'processing' && (
            <div className="text-center py-12">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Processing Your Data</h3>
              <p className="text-muted-foreground">
                Analyzing {parsedData.length} rows and generating insights...
              </p>
            </div>
          )}

          {step === 'complete' && (
            <div className="text-center py-12">
              <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Upload Complete!</h3>
              <p className="text-muted-foreground">
                Your traffic data has been processed successfully
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}