import { expect, afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'
import matchers, { TestingLibraryMatchers } from '@testing-library/jest-dom/matchers'

declare module 'vitest' {
	interface Assertion<T = any> extends TestingLibraryMatchers<T, void> {}
}

expect.extend(matchers)

afterEach(() => {
	cleanup()
})
