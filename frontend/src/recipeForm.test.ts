import { describe, expect, it } from 'vitest'
import { emptyForm, fromServerErrors, moveRow, newRow, parseLines, toRequest, validate } from './recipeForm'

const valid = () => ({
  ...emptyForm('CAKES'),
  title: ' Butter Cake ',
  ingredients: [newRow('For the cake', true), newRow('250 g butter'), newRow('  ')],
  steps: [newRow('Mix'), newRow('')],
})

describe('validate', () => {
  it('accepts a complete recipe', () => {
    expect(validate(valid())).toEqual({})
  })

  it('requires title, category, an ingredient and a step', () => {
    expect(Object.keys(validate(emptyForm())).sort()).toEqual(['category', 'ingredients', 'steps', 'title'])
  })

  it('does not count headings alone as ingredients', () => {
    const f = { ...valid(), ingredients: [newRow('For the icing', true)] }
    expect(validate(f).ingredients).toBeDefined()
  })

  it('checks number ranges and YouTube links', () => {
    const f = { ...valid(), servings: '0', prepMinutes: '1.5', youtubeUrl: 'https://vimeo.com/123' }
    expect(Object.keys(validate(f)).sort()).toEqual(['prepMinutes', 'servings', 'youtubeUrl'])
    expect(validate({ ...valid(), youtubeUrl: 'https://youtu.be/jNQXAC9IVRw' })).toEqual({})
  })

  it('accepts Sinhala text', () => {
    expect(validate({ ...valid(), title: 'කහ බත්' })).toEqual({})
  })
})

describe('toRequest', () => {
  it('trims text, drops blank rows and converts numbers', () => {
    const req = toRequest({ ...valid(), servings: '4', cookMinutes: '' })
    expect(req.title).toBe('Butter Cake')
    expect(req.ingredients).toEqual([{ text: 'For the cake', heading: true }, { text: '250 g butter', heading: false }])
    expect(req.steps).toEqual(['Mix'])
    expect(req.servings).toBe(4)
    expect(req.cookMinutes).toBeNull()
    expect(req.description).toBeNull()
  })
})

describe('parseLines', () => {
  it('splits pasted text and strips list markers', () => {
    const rows = parseLines('1. Boil water\n\n- Add tea\n• Serve hot\n2) Enjoy', false)
    expect(rows.map((r) => r.text)).toEqual(['Boil water', 'Add tea', 'Serve hot', 'Enjoy'])
  })

  it('turns # lines and short lines ending with ":" into headings for ingredients', () => {
    const rows = parseLines('# For the icing\n200 g sugar\nFilling:\n1 egg', true)
    expect(rows.map((r) => [r.text, !!r.heading])).toEqual([
      ['For the icing', true], ['200 g sugar', false], ['Filling', true], ['1 egg', false],
    ])
  })
})

describe('fromServerErrors', () => {
  it('maps indexed and special fields onto sections', () => {
    expect(fromServerErrors({ 'steps[1]': 'Steps can\'t be empty', ingredientsHaveNonHeading: 'Add one', title: 'Required' }))
      .toEqual({ steps: 'Steps can\'t be empty', ingredients: 'Add one', title: 'Required' })
  })
})

describe('moveRow', () => {
  it('swaps neighbours and ignores moves past the ends', () => {
    expect(moveRow(['a', 'b', 'c'], 0, 1)).toEqual(['b', 'a', 'c'])
    expect(moveRow(['a', 'b'], 0, -1)).toEqual(['a', 'b'])
  })
})

describe('tried status', () => {
  it('sends null when not set and the chosen value otherwise', () => {
    expect(toRequest(valid()).tried).toBeNull()
    expect(toRequest({ ...valid(), tried: 'FINAL' }).tried).toBe('FINAL')
  })
})
