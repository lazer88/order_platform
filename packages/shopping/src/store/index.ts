import { configureStore } from '@reduxjs/toolkit'
import counter, { CounterState } from './features/counter'

interface StoreState {
	counter: CounterState
}

const store = configureStore({
	reducer: {
		counter
	}
})

const { dispatch, getState } = store

export type { CounterState, StoreState }

export { dispatch, getState }

export default store
