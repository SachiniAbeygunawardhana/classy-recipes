import { describe, expect, it } from 'vitest'
import { emptyForm, newRow } from './recipeForm'
import { applyFix, contextOf, findingsFrom, joinSegments, segmentsOf, shiftAfterFix } from './spelling'

const form = () => ({
  ...emptyForm('CAKES'),
  title: 'Choclate Cake',
  ingredients: [newRow('flour 200 g'), newRow('සීනි 50 g'), newRow('vanila 1 tsp')],
  steps: [newRow('Add vanila and mix vanila.')],
})

describe('spelling', () => {
  it('skips Sinhala-only text and maps issues back to their field', () => {
    const f = form()
    const segs = segmentsOf(f)
    expect(segs.map((s) => s.label)).toEqual(['Title', 'Ingredient 1', 'Ingredient 2', 'Ingredient 3', 'Step 1'])
    const { text, starts } = joinSegments(segs)
    const at = (word: string, from = 0) => text.indexOf(word, from)
    const issues = [
      { offset: at('Choclate'), length: 8, message: 'Spelling', rule: 'MORFOLOGIK_RULE_EN_GB', type: 'misspelling', replacements: ['Chocolate'] },
      { offset: at('tsp'), length: 3, message: 'Spelling', rule: 'MORFOLOGIK_RULE_EN_GB', type: 'misspelling', replacements: ['tap'] },
      { offset: at('vanila', at('Add')), length: 6, message: 'Spelling', rule: 'MORFOLOGIK_RULE_EN_GB', type: 'misspelling', replacements: ['vanilla'] },
      { offset: at('vanila', at('mix')), length: 6, message: 'Spelling', rule: 'MORFOLOGIK_RULE_EN_GB', type: 'misspelling', replacements: ['vanilla'] },
    ]
    const found = findingsFrom(segs, starts, issues, new Set())
    expect(found.map((x) => `${x.label}:${x.word}`)).toEqual(['Title:Choclate', 'Step 1:vanila', 'Step 1:vanila'])
  })

  it('applies fixes and keeps later suggestions in the same field in place', () => {
    let f = form()
    const segs = segmentsOf(f)
    const { text, starts } = joinSegments(segs)
    const step = text.indexOf('Add')
    const issues = [4, 19].map((o) => ({
      offset: step + o, length: 6, message: '', rule: 'MORFOLOGIK_RULE_EN_GB', type: 'misspelling', replacements: ['vanilla'],
    }))
    let found = findingsFrom(segs, starts, issues, new Set())
    f = applyFix(f, found[0], 'vanilla')!
    found = shiftAfterFix(found, found[0], 'vanilla', f.steps[0].text)
    expect(found[0].before).toBe('Add vanilla and mix ')
    f = applyFix(f, found[0], 'vanilla')!
    expect(f.steps[0].text).toBe('Add vanilla and mix vanilla.')
  })

  it('marks cut-off context with an ellipsis only when cut', () => {
    expect(contextOf('Chop the choclate', 9, 8)).toEqual({ before: 'Chop the ', after: '' })
    const long = 'x'.repeat(40) + ' word ' + 'y'.repeat(40)
    const c = contextOf(long, 41, 4)
    expect(c.before.startsWith('…')).toBe(true)
    expect(c.after.endsWith('…')).toBe(true)
  })

  it('refuses a fix when the text changed after the check', () => {
    const f = form()
    const segs = segmentsOf(f)
    const { text, starts } = joinSegments(segs)
    const [finding] = findingsFrom(segs, starts, [
      { offset: text.indexOf('Choclate'), length: 8, message: '', rule: 'X', type: 'grammar', replacements: ['Chocolate'] },
    ], new Set())
    expect(applyFix({ ...f, title: 'Cake' }, finding, 'Chocolate')).toBeNull()
  })
})
