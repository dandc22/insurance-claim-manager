"use client"

import { useState, useCallback } from "react"
import { useDropzone } from "react-dropzone"
import { 
  Upload, 
  File, 
  FileText, 
  Image as ImageIcon, 
  Trash2, 
  Download,
  Loader2,
  X
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { trpc } from "@/lib/trpc/client"
import { formatDistanceToNow } from "date-fns"

interface Attachment {
  id: string
  filename: string
  blobPathname: string
  fileSize: number
  mimeType: string
  createdAt: Date
  uploadedBy: { name: string | null } | null
}

interface AttachmentsProps {
  claimId: string
  attachments: Attachment[]
  onUploadComplete?: () => void
}

export function Attachments({ claimId, attachments, onUploadComplete }: AttachmentsProps) {
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState<string | null>(null)
  
  const utils = trpc.useUtils()
  
  const deleteAttachment = trpc.claims.deleteAttachment.useMutation({
    onSuccess: () => {
      utils.claims.getById.invalidate({ id: claimId })
    },
  })

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return
    
    setIsUploading(true)
    
    for (const file of acceptedFiles) {
      setUploadProgress(`Uploading ${file.name}...`)
      
      try {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('claimId', claimId)
        
        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        })
        
        if (!response.ok) {
          const error = await response.json()
          throw new Error(error.error || 'Upload failed')
        }
        
        const data = await response.json()
        
        // Save attachment record to database
        await fetch('/api/trpc/claims.addAttachment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            json: {
              claimId,
              filename: data.filename,
              blobPathname: data.pathname,
              fileSize: data.size,
              mimeType: data.mimeType,
            }
          }),
        })
        
      } catch (error) {
        console.error('Upload error:', error)
        alert(error instanceof Error ? error.message : 'Upload failed')
      }
    }
    
    setIsUploading(false)
    setUploadProgress(null)
    utils.claims.getById.invalidate({ id: claimId })
    onUploadComplete?.()
  }, [claimId, utils, onUploadComplete])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/*': ['.png', '.jpg', '.jpeg', '.gif'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/vnd.ms-excel': ['.xls'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
    },
    maxSize: 10 * 1024 * 1024, // 10MB
    disabled: isUploading,
  })

  const handleDelete = async (attachmentId: string) => {
    if (!confirm('Are you sure you want to delete this attachment?')) return
    deleteAttachment.mutate({ attachmentId })
  }

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) return <ImageIcon className="w-4 h-4" />
    if (mimeType === 'application/pdf') return <FileText className="w-4 h-4" />
    return <File className="w-4 h-4" />
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Attachments</CardTitle>
        <CardDescription>
          Upload supporting documents for this claim
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Upload Zone */}
        <div
          {...getRootProps()}
          className={`
            border-2 border-dashed rounded-lg p-6 text-center cursor-pointer
            transition-colors
            ${isDragActive 
              ? 'border-primary bg-primary/5' 
              : 'border-border hover:border-primary/50 hover:bg-muted/50'
            }
            ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}
          `}
        >
          <input {...getInputProps()} />
          {isUploading ? (
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">{uploadProgress}</p>
            </div>
          ) : isDragActive ? (
            <div className="flex flex-col items-center gap-2">
              <Upload className="w-8 h-8 text-primary" />
              <p className="text-sm font-medium">Drop files here</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <Upload className="w-8 h-8 text-muted-foreground" />
              <p className="text-sm font-medium">
                Drag & drop files here, or click to select
              </p>
              <p className="text-xs text-muted-foreground">
                PDF, images, Word, Excel (max 10MB)
              </p>
            </div>
          )}
        </div>

        {/* Attachments List */}
        {attachments.length > 0 && (
          <div className="space-y-2">
            {attachments.map((attachment) => (
              <div
                key={attachment.id}
                className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2 bg-background rounded">
                    {getFileIcon(attachment.mimeType)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">
                      {attachment.filename}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(attachment.fileSize)} • 
                      {attachment.uploadedBy?.name && ` ${attachment.uploadedBy.name} • `}
                      {formatDistanceToNow(new Date(attachment.createdAt), { addSuffix: true })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    asChild
                  >
                    <a 
                      href={`/api/file?pathname=${encodeURIComponent(attachment.blobPathname)}`}
                      download={attachment.filename}
                    >
                      <Download className="w-4 h-4" />
                    </a>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(attachment.id)}
                    disabled={deleteAttachment.isPending}
                  >
                    {deleteAttachment.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4 text-destructive" />
                    )}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {attachments.length === 0 && !isUploading && (
          <p className="text-sm text-muted-foreground text-center py-4">
            No attachments yet. Upload files to get started.
          </p>
        )}
      </CardContent>
    </Card>
  )
}
