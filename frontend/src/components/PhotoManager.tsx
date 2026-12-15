import { ChangeEvent, useRef, useState } from 'react'
import { api, ApiError } from '../api'
import { resizeImage } from '../imageResize'
import type { PhotoInfo } from '../types'
import ConfirmDialog from './ConfirmDialog'
import Icon from './Icon'

export const MAX_PHOTOS = 5

export interface PendingPhoto {
  key: string
  blob: Blob
  url: string // object URL for preview
}

interface Props {
  /** When set, changes are saved immediately. Otherwise photos are kept as "pending" until the recipe is created. */
  slug?: string
  photos: PhotoInfo[]
  onPhotos: (photos: PhotoInfo[]) => void
  pending: PendingPhoto[]
  onPending: (pending: PendingPhoto[]) => void
}

type Item = { id: string; src: string; saved?: PhotoInfo; pending?: PendingPhoto }

export default function PhotoManager({ slug, photos, onPhotos, pending, onPending }: Props) {
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [toRemove, setToRemove] = useState<Item | null>(null)

  const items: Item[] = [
    ...photos.map((p) => ({ id: `s${p.id}`, src: p.thumbUrl, saved: p })),
    ...pending.map((p) => ({ id: p.key, src: p.url, pending: p })),
  ]
  const room = MAX_PHOTOS - items.length

  const onFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).slice(0, room)
    e.target.value = ''
    if (!files.length) return
    setError(null)
    let saved = photos
    const staged: PendingPhoto[] = []
    try {
      for (const [i, file] of files.entries()) {
        setBusy(`Preparing photo ${i + 1} of ${files.length}…`)
        const blob = await resizeImage(file)
        if (slug) {
          setBusy(`Uploading photo ${i + 1} of ${files.length}…`)
          saved = [...saved, await api.uploadPhoto(slug, blob)]
          onPhotos(saved)
        } else {
          staged.push({ key: `p${Date.now()}-${i}`, blob, url: URL.createObjectURL(blob) })
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      if (staged.length) onPending([...pending, ...staged])
      setBusy(null)
    }
  }

  const makeCover = async (item: Item) => {
    setError(null)
    if (item.pending) {
      onPending([item.pending, ...pending.filter((p) => p !== item.pending)])
      return
    }
    if (!slug || !item.saved) return
    const ids = [item.saved.id, ...photos.filter((p) => p !== item.saved).map((p) => p.id)]
    setBusy('Saving order…')
    try {
      onPhotos(await api.reorderPhotos(slug, ids))
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not change the cover')
    } finally {
      setBusy(null)
    }
  }

  const remove = async () => {
    const item = toRemove
    if (!item) return
    setError(null)
    if (item.pending) {
      URL.revokeObjectURL(item.pending.url)
      onPending(pending.filter((p) => p !== item.pending))
    } else if (item.saved) {
      setBusy('Removing…')
      try {
        await api.deletePhoto(item.saved.id)
        onPhotos(photos.filter((p) => p !== item.saved))
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Could not remove the photo')
      } finally {
        setBusy(null)
      }
    }
    setToRemove(null)
  }

  return (
    <div className="photo-manager">
      <ul className="photo-grid">
        {items.map((item, i) => (
          <li key={item.id} className="photo-tile">
            <img src={item.src} alt={`Photo ${i + 1}`} />
            {i === 0 && <span className="cover-flag">Cover</span>}
            <div className="photo-tools">
              {i > 0 && (
                <button type="button" className="tool light" title="Make cover" aria-label={`Make photo ${i + 1} the cover`}
                        onClick={() => makeCover(item)} disabled={!!busy}>
                  <Icon name="star" size={16} />
                </button>
              )}
              <button type="button" className="tool light" title="Remove" aria-label={`Remove photo ${i + 1}`}
                      onClick={() => setToRemove(item)} disabled={!!busy}>
                <Icon name="trash" size={16} />
              </button>
            </div>
          </li>
        ))}
        {room > 0 && (
          <li>
            <button type="button" className="photo-add" onClick={() => input.current?.click()} disabled={!!busy}>
              <Icon name="camera" size={26} />
              <span>Add photo</span>
              <span className="small muted">{room} of {MAX_PHOTOS} left</span>
            </button>
          </li>
        )}
      </ul>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={onFiles} />
      {busy && <p className="small muted" aria-live="polite"><span className="spinner" aria-hidden="true" />{busy}</p>}
      {error && <p className="field-error" role="alert">{error}</p>}
      {!slug && pending.length > 0 && <p className="small muted">Photos upload when you save the recipe.</p>}

      <ConfirmDialog open={!!toRemove} title="Remove this photo?" confirmLabel="Remove" danger busy={!!busy}
                     onConfirm={remove} onCancel={() => setToRemove(null)}>
        {toRemove?.saved ? 'The photo is deleted from the recipe straight away.' : undefined}
      </ConfirmDialog>
    </div>
  )
}
