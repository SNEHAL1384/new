import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Eye } from 'lucide-react'

interface DataPreviewTableProps {
  data: any[]
  mapping: Record<string, string>
}

export function DataPreviewTable({ data, mapping }: DataPreviewTableProps) {
  const previewData = data.slice(0, 10)
  const columns = Object.keys(data[0] || {})

  const getMappedFieldLabel = (column: string) => {
    const field = mapping[column]
    if (!field) return null
    
    const fieldLabels: Record<string, string> = {
      timestamp: 'Timestamp',
      location: 'Location',
      vehicle_type: 'Vehicle Type',
      count: 'Count',
      direction: 'Direction'
    }
    
    return fieldLabels[field] || field
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Eye className="h-5 w-5" />
          Data Preview
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Preview of first 10 rows • Total: {data.length} rows
        </p>
      </CardHeader>
      <CardContent>
        <div className="rounded-lg border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map((column) => (
                  <TableHead key={column} className="whitespace-nowrap">
                    <div className="space-y-1">
                      <div>{column}</div>
                      {getMappedFieldLabel(column) && (
                        <Badge variant="secondary" className="text-xs">
                          {getMappedFieldLabel(column)}
                        </Badge>
                      )}
                    </div>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {previewData.map((row, index) => (
                <TableRow key={index}>
                  {columns.map((column) => (
                    <TableCell key={column} className="whitespace-nowrap">
                      {String(row[column] || '')}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}