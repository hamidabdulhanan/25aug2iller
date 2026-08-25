// Reusable admin image picker: shows a preview, an "Upload Photo"
// button that opens the device's file picker (camera roll on mobile),
// uploads straight to Supabase Storage, and reports the resulting
// public URL back to the parent form. No manual path-typing needed.

import { useRef, useState } from 'react'
import { Upload, X, Loader2 } from 'lucide-react'
import { uploadImage } from '../../services/uploadService'
import ImageWithFallback from '../ui/ImageWithFallback'

export default function ImageUploader({ value, onChange, folder, label = 'Photo' }) {
  const inputRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const handleFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setError('')
    setUploading(true)
    try {
      const url = await uploadImage(file, folder)
      onChange(url)
    } catch {
      setError('Upload failed — please try again.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div>
      <label className="text-cream-100 text-sm font-medium mb-1.5 block">{label}</label>
      <div className="flex items-center gap-3">
        <div className="w-16 h-16 rounded-xl overflow-hidden bg-charcoal-900 border border-charcoal-700 shrink-0">
          {value ? (
            <ImageWithFallback src={value} alt={label} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-cream-500">
              <Upload size={18} />
            </div>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="flex items-center gap-1.5 text-xs font-semibold bg-charcoal-800 border border-charcoal-700 hover:border-amber-500 text-cream-100 rounded-full px-3 py-1.5 disabled:opacity-60"
          >
            {uploading ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />}
            {uploading ? 'Uploading...' : value ? 'Replace Photo' : 'Upload Photo'}
          </button>
          {value && !uploading && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="flex items-center gap-1 text-xs text-cream-500 hover:text-error-500"
            >
              <X size={12} /> Remove
            </button>
          )}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFile}
          className="hidden"
        />
      </div>
      {error && <p className="text-error-500 text-xs mt-1.5">{error}</p>}
    </div>
  )
}
