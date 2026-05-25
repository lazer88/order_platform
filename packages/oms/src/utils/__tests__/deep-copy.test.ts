import { deepCopy } from '../common/index'
describe('deepCopy', () => {
  it('should deeply copy objects', () => {
    const obj = { a: 1, b: { c: 2 } }
    const copy = deepCopy(obj)
    expect(copy).not.toBe(obj)
    expect(copy).toEqual(obj)
    copy.b.c = 3
    expect(obj.b.c).toBe(2)
  })
})
