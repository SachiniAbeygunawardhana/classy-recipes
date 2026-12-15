import { FormEvent, useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { api, ApiError } from '../api'
import { useAuth } from '../auth'
import { CATEGORIES, categoryById } from '../categories'
import ConfirmDialog from '../components/ConfirmDialog'
import Icon from '../components/Icon'
import ListEditor from '../components/ListEditor'
import PhotoManager, { PendingPhoto } from '../components/PhotoManager'
import { ErrorMessage, Loading } from '../components/Status'
import { textFieldProps } from '../lang'
import SpellCheck from '../components/SpellCheck'
import { TRIED } from '../tried'
import { emptyForm, FieldErrors, FormState, fromRecipe, fromServerErrors, toRequest, validate } from '../recipeForm'
import type { CategoryId, PhotoInfo } from '../types'

/** Create (/new) or edit (/recipes/:slug/edit) a recipe. Owner only. */
export default function EditRecipePage() {
  const { slug } = useParams()
  const { owner, checked } = useAuth()
  const location = useLocation()

  if (!checked) return <div className="wrap section"><Loading /></div>
  if (!owner) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />
  return slug ? <EditExisting slug={slug} /> : <RecipeEditor key="new" />
}

function EditExisting({ slug }: { slug: string }) {
  const [state, setState] = useState<{ form?: FormState; photos?: PhotoInfo[]; error?: Error }>({})
  useEffect(() => {
    api.recipe(slug).then(
      (r) => setState({ form: fromRecipe(r), photos: r.photos }),
      (error: Error) => setState({ error }),
    )
  }, [slug])
  if (state.error) return <div className="wrap section"><ErrorMessage error={state.error} /></div>
  if (!state.form) return <div className="wrap section"><Loading /></div>
  return <RecipeEditor key={slug} slug={slug} initial={state.form} initialPhotos={state.photos!} />
}

interface EditorProps {
  slug?: string
  initial?: FormState
  initialPhotos?: PhotoInfo[]
}

function RecipeEditor({ slug, initial, initialPhotos = [] }: EditorProps) {
  const navigate = useNavigate()
  const notice = (useLocation().state as { notice?: string } | null)?.notice
  const preset = useSearchParams()[0].get('category') as CategoryId | null
  const start = useMemo(() => initial ?? emptyForm(CATEGORIES.some((c) => c.id === preset) ? preset! : ''), [initial, preset])

  const [form, setForm] = useState<FormState>(start)
  const [photos, setPhotos] = useState<PhotoInfo[]>(initialPhotos)
  const [pending, setPending] = useState<PendingPhoto[]>([])
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const dirty = JSON.stringify(toRequest(form)) !== JSON.stringify(toRequest(start)) || pending.length > 0
  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
    if (errors[key]) setErrors(({ [key]: _, ...rest }) => rest)
  }

  const showErrors = (errs: FieldErrors) => {
    setErrors(errs)
    setTimeout(() => document.querySelector('.has-error, [aria-invalid="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 0)
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)
    const errs = validate(form)
    if (Object.keys(errs).length) return showErrors(errs)

    setSaving('Saving…')
    try {
      const body = toRequest(form)
      const saved = slug ? await api.updateRecipe(slug, body) : await api.createRecipe(body)
      const failed: string[] = []
      for (const [i, p] of pending.entries()) {
        setSaving(`Uploading photo ${i + 1} of ${pending.length}…`)
        try {
          await api.uploadPhoto(saved.slug, p.blob)
        } catch (err) {
          failed.push(err instanceof Error ? err.message : 'upload failed')
        }
        URL.revokeObjectURL(p.url)
      }
      setPending([])
      if (failed.length) {
        navigate(`/recipes/${saved.slug}/edit`, {
          replace: true,
          state: { notice: `Recipe saved, but ${failed.length} photo(s) could not be uploaded: ${failed[0]}` },
        })
      } else {
        navigate(`/recipes/${saved.slug}`, { replace: !slug })
      }
    } catch (err) {
      if (err instanceof ApiError && err.errors) showErrors(fromServerErrors(err.errors))
      setFormError(err instanceof Error ? err.message : 'Saving failed')
    } finally {
      setSaving(null)
    }
  }

  const doDelete = async () => {
    if (!slug) return
    setSaving('Deleting…')
    try {
      await api.deleteRecipe(slug)
      navigate(`/category/${categoryById(start.category as CategoryId).path}`, { replace: true })
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Delete failed')
      setConfirmDelete(false)
    } finally {
      setSaving(null)
    }
  }

  const field = (key: keyof FormState) => ({
    id: `f-${key}`,
    'aria-invalid': errors[key] ? true : undefined,
    'aria-describedby': errors[key] ? `e-${key}` : undefined,
  })
  const err = (key: string) => errors[key] && <p id={`e-${key}`} className="field-error">{errors[key]}</p>

  return (
    <>
      <section className="page-head plain">
        <div className="wrap narrow">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link> <span aria-hidden="true">/</span>{' '}
            {slug ? <Link to={`/recipes/${slug}`}>{start.title}</Link> : <span>New recipe</span>}
          </nav>
          <h1 className="display small">{slug ? 'Edit recipe' : 'New recipe'}</h1>
          <p className="page-sub">Fields marked * are required.</p>
        </div>
      </section>

      <form className="wrap narrow editor" onSubmit={submit} noValidate>
        {notice && <p className="notice" role="status">{notice}</p>}

        <section className="form-card">
          <h2 className="form-section-title">Basics</h2>
          <div className="field">
            <label className="field-label" htmlFor="f-title">Title *</label>
            <input {...field('title')} className="input" value={form.title} {...textFieldProps(form.title)} maxLength={120}
                   onChange={(e) => set('title', e.target.value)} placeholder="e.g. Chicken Curry" />
            {err('title')}
          </div>
          <div className="field">
            <label className="field-label" htmlFor="f-category">Category *</label>
            <select {...field('category')} className="input" value={form.category}
                    onChange={(e) => set('category', e.target.value as CategoryId)}>
              <option value="" disabled>Choose a category</option>
              {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
            {err('category')}
          </div>
          <fieldset className="field tried-choice">
            <legend className="field-label">Have you tried it?</legend>
            <div className="tried-options">
              {[{ id: '' as const, label: 'Not set', tone: 'none' }, ...TRIED].map((t) => (
                <label key={t.id || 'none'} className={`tried-option tried-${t.tone}${form.tried === t.id ? ' is-selected' : ''}`}>
                  <input type="radio" name="tried" value={t.id} checked={form.tried === t.id}
                         onChange={() => set('tried', t.id)} />
                  <span className="tried-dot" aria-hidden="true" />
                  {t.label}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="field">
            <label className="field-label" htmlFor="f-description">Short description</label>
            <textarea {...field('description')} className="input" rows={2} maxLength={500} value={form.description}
                      {...textFieldProps(form.description)} onChange={(e) => set('description', e.target.value)}
                      placeholder="One line about the dish (optional)" />
            {err('description')}
          </div>
          <div className="field-row">
            {([['servings', 'Serves'], ['prepMinutes', 'Prep (min)'], ['cookMinutes', 'Cook (min)']] as const).map(([key, label]) => (
              <div className="field" key={key}>
                <label className="field-label" htmlFor={`f-${key}`}>{label}</label>
                <input {...field(key)} className="input" type="number" inputMode="numeric" min={0} value={form[key]}
                       onChange={(e) => set(key, e.target.value)} />
                {err(key)}
              </div>
            ))}
          </div>
        </section>

        <section className="form-card">
          <h2 className="form-section-title">Ingredients *</h2>
          <ListEditor label="Ingredients" itemLabel="Ingredient" placeholder="e.g. 2 cups flour" allowHeadings
                      rows={form.ingredients} onChange={(rows) => set('ingredients', rows)} error={errors.ingredients} />
        </section>

        <section className="form-card">
          <h2 className="form-section-title">Method *</h2>
          <ListEditor label="Steps" itemLabel="Step" placeholder="Describe this step" multiline numbered
                      rows={form.steps} onChange={(rows) => set('steps', rows)} error={errors.steps} />
        </section>

        <section className="form-card">
          <h2 className="form-section-title">Tips <span className="optional">optional</span></h2>
          <ListEditor label="Tips" itemLabel="Tip" placeholder="A helpful tip" multiline
                      rows={form.tips} onChange={(rows) => set('tips', rows)} error={errors.tips} />
        </section>

        <section className="form-card">
          <h2 className="form-section-title">Video <span className="optional">optional</span></h2>
          <div className="field">
            <label className="field-label" htmlFor="f-youtubeUrl">YouTube link</label>
            <input {...field('youtubeUrl')} className="input" type="url" inputMode="url" value={form.youtubeUrl}
                   onChange={(e) => set('youtubeUrl', e.target.value)} placeholder="https://www.youtube.com/watch?v=…" />
            {err('youtubeUrl')}
          </div>
        </section>

        <section className="form-card">
          <h2 className="form-section-title">Photos <span className="optional">optional</span></h2>
          <PhotoManager slug={slug} photos={photos} onPhotos={setPhotos} pending={pending} onPending={setPending} />
        </section>

        <SpellCheck form={form} onChange={setForm} />

        {formError && <p className="field-error form-error" role="alert">{formError}</p>}

        <div className="save-bar">
          <Link to={slug ? `/recipes/${slug}` : '/'} className="btn btn-ghost">Cancel</Link>
          <button type="submit" className="btn btn-primary" disabled={!!saving}>
            {saving ?? (slug ? 'Save changes' : 'Create recipe')}
          </button>
        </div>

        {slug && (
          <section className="danger-zone">
            <div>
              <h2 className="form-section-title">Delete recipe</h2>
              <p className="small muted">Removes the recipe and its photos permanently.</p>
            </div>
            <button type="button" className="btn btn-danger-outline" onClick={() => setConfirmDelete(true)}>
              <Icon name="trash" size={16} /> Delete
            </button>
          </section>
        )}
      </form>

      <ConfirmDialog open={confirmDelete} title={`Delete “${start.title}”?`} confirmLabel="Delete recipe" danger
                     busy={saving === 'Deleting…'} onConfirm={doDelete} onCancel={() => setConfirmDelete(false)}>
        This can’t be undone. The recipe and its photos will be removed from the site.
      </ConfirmDialog>
    </>
  )
}
