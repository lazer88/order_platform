import { configureStore } from '@reduxjs/toolkit'
import counter, { CounterState } from './features/counter'

export type StoreState = {
	counter: CounterState
}

const store = configureStore({
	reducer: {
		counter
	}
})

export const { dispatch, getState } = store

export type { CounterState }

export default store
