import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Settings } from 'lucide-react'

interface ColumnMapperProps {
  detectedColumns: string[]
  mapping: Record<string, string>
  onMappingChange: (mapping: Record<string, string>) => void
}

const requiredFields = [
  { key: 'timestamp', label: 'Timestamp/Date', required: true },
  { key: 'location', label: 'Location/Junction', required: true },
  { key: 'vehicle_type', label: 'Vehicle Type', required: true },
  { key: 'count', label: 'Count/Volume', required: true },
  { key: 'direction', label: 'Direction', required: false }
]

export function ColumnMapper({ detectedColumns, mapping, onMappingChange }: ColumnMapperProps) {
  const handleMappingChange = (field: string, column: string) => {
    onMappingChange({
      ...mapping,
      [column]: field
    })
  }

  const getMappedField = (column: string) => {
    return mapping[column] || undefined
  }

  const getUnmappedRequiredFields = () => {
    const mappedFields = new Set(Object.values(mapping))
    return requiredFields.filter(field => field.required && !mappedFields.has(field.key))
  }

  const unmappedRequired = getUnmappedRequiredFields()

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5" />
          Map Columns to Fields
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Map your file columns to the required fields for analysis
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {detectedColumns.map((column) => (
            <div key={column} className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex-1">
                <Label className="font-medium">{column}</Label>
                <p className="text-xs text-muted-foreground">Column from your file</p>
              </div>
              <div className="w-48">
                <Select 
                  value={getMappedField(column)} 
                  onValueChange={(value) => handleMappingChange(value, column)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select field..." />
                  </SelectTrigger>
                  <SelectContent>
                    {requiredFields.map((field) => (
                      <SelectItem key={field.key} value={field.key}>
                        {field.label}
                        {field.required && <Badge variant="secondary" className="ml-2">Required</Badge>}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          ))}
          
          {unmappedRequired.length > 0 && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
              <p className="text-sm text-destructive font-medium">
                Missing required fields: {unmappedRequired.map(f => f.label).join(', ')}
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}