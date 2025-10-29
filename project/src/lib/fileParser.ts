import * as XLSX from 'xlsx'

export interface ParsedData {
  data: any[]
  detectedMapping: Record<string, string>
}

export async function parseExcelFile(file: File): Promise<ParsedData> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer)
        const workbook = XLSX.read(data, { type: 'array' })
        
        // Get first worksheet
        const sheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[sheetName]
        
        // Convert to JSON
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { 
          header: 1,
          defval: ''
        }) as any[][]
        
        if (jsonData.length < 2) {
          throw new Error('File must contain at least header row and one data row')
        }
        
        // Extract headers (first row)
        const headers = jsonData[0].map(h => String(h).trim())
        
        // Convert to objects
        const rows = jsonData.slice(1).map(row => {
          const obj: any = {}
          headers.forEach((header, index) => {
            obj[header] = row[index] || ''
          })
          return obj
        }).filter(row => Object.values(row).some(val => val !== ''))
        
        // Auto-detect column mapping
        const detectedMapping = autoDetectMapping(headers)
        
        resolve({
          data: rows,
          detectedMapping
        })
      } catch (error) {
        reject(error)
      }
    }
    
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsArrayBuffer(file)
  })
}

function autoDetectMapping(headers: string[]): Record<string, string> {
  const mapping: Record<string, string> = {}
  
  const patterns = {
    timestamp: ['timestamp', 'date', 'time', 'datetime', 'date_time'],
    location: ['location', 'junction', 'segment', 'place', 'area'],
    vehicle_type: ['vehicle', 'type', 'vehicle_type', 'category'],
    count: ['count', 'volume', 'number', 'total', 'qty'],
    direction: ['direction', 'dir', 'way', 'flow']
  }
  
  headers.forEach(header => {
    const headerLower = header.toLowerCase().trim()
    
    for (const [field, keywords] of Object.entries(patterns)) {
      if (keywords.some(keyword => headerLower.includes(keyword))) {
        mapping[header] = field
        break
      }
    }
  })
  
  return mapping
}