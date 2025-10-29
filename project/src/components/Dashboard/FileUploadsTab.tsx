import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { FileText, BarChart3, Trash2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/use-toast'
import { format } from 'date-fns'

interface Upload {
  id: string
  filename: string
  file_type: string
  rows_count: number
  status: string
  created_at: string
}

export function FileUploadsTab() {
  const [uploads, setUploads] = useState<Upload[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()
  const { toast } = useToast()

  useEffect(() => {
    if (!user) return

    async function fetchUploads() {
      try {
        const { data, error } = await supabase
          .from('uploads')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })

        if (error) throw error
        setUploads(data || [])
      } catch (error) {
        console.error('Error fetching uploads:', error)
        toast({
          title: 'Error',
          description: 'Failed to load upload history',
          variant: 'destructive'
        })
      } finally {
        setLoading(false)
      }
    }

    fetchUploads()
  }, [user])

  const deleteUpload = async (uploadId: string) => {
    try {
      const { error } = await supabase
        .from('uploads')
        .delete()
        .eq('id', uploadId)
        .eq('user_id', user?.id)

      if (error) throw error

      setUploads(uploads.filter(upload => upload.id !== uploadId))
      toast({
        title: 'Upload deleted',
        description: 'File and associated data removed successfully'
      })
    } catch (error) {
      console.error('Error deleting upload:', error)
      toast({
        title: 'Error',
        description: 'Failed to delete upload',
        variant: 'destructive'
      })
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">File Uploads</h1>
        <Card>
          <CardContent className="p-6">
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="h-5 w-5 bg-muted rounded animate-pulse" />
                    <div className="space-y-2">
                      <div className="h-4 w-32 bg-muted rounded animate-pulse" />
                      <div className="h-3 w-24 bg-muted rounded animate-pulse" />
                    </div>
                  </div>
                  <div className="h-6 w-16 bg-muted rounded animate-pulse" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">File Uploads</h1>
          <p className="text-muted-foreground">
            Manage your uploaded traffic data files
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upload History</CardTitle>
        </CardHeader>
        <CardContent>
          {uploads.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No files uploaded yet</h3>
              <p className="text-muted-foreground mb-6">
                Upload your first traffic data file to get started with analytics
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>File Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Rows</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Upload Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {uploads.map((upload) => (
                  <TableRow key={upload.id}>
                    <TableCell className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{upload.filename}</span>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {upload.file_type.toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell>{upload.rows_count.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge 
                        variant={upload.status === 'processed' ? 'default' : 'secondary'}
                      >
                        {upload.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {format(new Date(upload.created_at), 'MMM d, yyyy HH:mm')}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="outline" className="gap-1">
                          <BarChart3 className="h-3 w-3" />
                          Analyze
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          onClick={() => deleteUpload(upload.id)}
                          className="gap-1 text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}