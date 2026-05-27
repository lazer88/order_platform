import { deepOmitBy, deepOmit } from '../common/index'
describe('deepOmitBy', () => {
  it('should omit keys by predicate', () => {
    const obj = { a: 1, b: undefined, c: null }
    const result = deepOmitBy(obj, v => v === undefined)
    expect(result).toEqual({ a: 1, c: null })
  })
})
describe('deepOmit', () => {
  it('should omit keys by name', () => {
    const obj = { a: 1, b: 2, c: { d: 3 } }
    const result = deepOmit(obj, ['b', 'd'])
    expect(result).toEqual({ a: 1, c: {} })
  })
})
