import { useState } from 'react'
import { textFieldProps } from '../lang'
import { moveRow, newRow, parseLines, Row } from '../recipeForm'
import Icon from './Icon'

interface Props {
  label: string
  rows: Row[]
  onChange: (rows: Row[]) => void
  itemLabel: string // e.g. "Ingredient"
  placeholder: string
  multiline?: boolean
  numbered?: boolean
  allowHeadings?: boolean
  error?: string
}

/** Editable ordered list: add, remove, reorder, mark headings, or paste many lines at once. */
export default function ListEditor({ label, rows, onChange, itemLabel, placeholder, multiline, numbered, allowHeadings, error }: Props) {
  const [bulk, setBulk] = useState<string | null>(null)
  const update = (i: number, patch: Partial<Row>) => onChange(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)))
  const focusLast = (id: string) => setTimeout(() => document.getElementById(id)?.focus(), 0)

  const add = (heading = false) => {
    const row = newRow('', heading)
    onChange([...rows, row])
    focusLast(row.key)
  }

  const applyBulk = () => {
    if (bulk?.trim()) {
      const kept = rows.filter((r) => r.text.trim() !== '')
      onChange([...kept, ...parseLines(bulk, !!allowHeadings)])
    }
    setBulk(null)
  }

  let n = 0
  return (
    <fieldset className={`list-editor${error ? ' has-error' : ''}`}>
      <legend className="field-label">{label}</legend>
      {rows.length === 0 && <p className="muted small">None yet.</p>}
      <ol className="list-rows">
        {rows.map((row, i) => {
          if (!row.heading) n++
          const Input = multiline ? 'textarea' : 'input'
          return (
            <li key={row.key} className={`list-row${row.heading ? ' is-heading' : ''}`}>
              {numbered && <span className="row-no" aria-hidden="true">{n}</span>}
              <Input
                id={row.key}
                className="input"
                value={row.text}
                {...textFieldProps(row.text)}
                rows={multiline ? 2 : undefined}
                placeholder={row.heading ? 'Group heading, e.g. For the icing' : placeholder}
                aria-label={row.heading ? `Heading ${i + 1}` : `${itemLabel} ${numbered ? n : i + 1}`}
                onChange={(e) => update(i, { text: e.target.value })}
                onKeyDown={(e) => {
                  if (!multiline && e.key === 'Enter') {
                    e.preventDefault()
                    if (i === rows.length - 1) add()
                    else document.getElementById(rows[i + 1].key)?.focus()
                  }
                }}
              />
              <div className="row-tools">
                {allowHeadings && (
                  <button type="button" className={`tool${row.heading ? ' on' : ''}`} aria-pressed={!!row.heading}
                          title={row.heading ? 'Make a normal line' : 'Make a heading'} aria-label="Toggle heading"
                          onClick={() => update(i, { heading: !row.heading })}>
                    <Icon name="heading" size={16} />
                  </button>
                )}
                <button type="button" className="tool" title="Move up" aria-label="Move up" disabled={i === 0}
                        onClick={() => onChange(moveRow(rows, i, -1))}>
                  <Icon name="up" size={16} />
                </button>
                <button type="button" className="tool" title="Move down" aria-label="Move down" disabled={i === rows.length - 1}
                        onClick={() => onChange(moveRow(rows, i, 1))}>
                  <Icon name="down" size={16} />
                </button>
                <button type="button" className="tool danger" title="Remove" aria-label="Remove"
                        onClick={() => onChange(rows.filter((_, j) => j !== i))}>
                  <Icon name="close" size={16} />
                </button>
              </div>
            </li>
          )
        })}
      </ol>
      {error && <p className="field-error" role="alert">{error}</p>}

      {bulk === null ? (
        <div className="list-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => add()}>
            <Icon name="plus" size={16} /> Add {itemLabel.toLowerCase()}
          </button>
          {allowHeadings && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => add(true)}>
              <Icon name="heading" size={16} /> Add heading
            </button>
          )}
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setBulk('')}>
            <Icon name="list" size={16} /> Paste many
          </button>
        </div>
      ) : (
        <div className="bulk">
          <label className="small muted" htmlFor={`bulk-${label}`}>
            One per line.{allowHeadings && ' Start a line with # (or end it with :) to make it a heading.'}
          </label>
          <textarea id={`bulk-${label}`} className="input" rows={6} value={bulk} autoFocus
                    onChange={(e) => setBulk(e.target.value)} />
          <div className="list-actions">
            <button type="button" className="btn btn-primary btn-sm" onClick={applyBulk}>Add lines</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setBulk(null)}>Cancel</button>
          </div>
        </div>
      )}
    </fieldset>
  )
}
