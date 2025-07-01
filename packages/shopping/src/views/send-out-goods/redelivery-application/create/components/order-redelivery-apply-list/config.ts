import { createContext } from 'react'
import { Dependent } from './interface'

const DependentContext = createContext<Partial<Dependent>>({})

export { DependentContext }
