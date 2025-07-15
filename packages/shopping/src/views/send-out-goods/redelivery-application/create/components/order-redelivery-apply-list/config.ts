import { createContext } from '@shared/deps/react'
import { Dependent } from './interface'

const DependentContext = createContext<Partial<Dependent>>({})

export { DependentContext }
