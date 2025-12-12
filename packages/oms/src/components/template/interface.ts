import React from 'react'

type XOR<A, B> = (A & { [K in Exclude<keyof B, keyof A>]?: never }) | (B & { [K in Exclude<keyof A, keyof B>]?: never })

type Base = Partial<{ children: React.ReactNode; fillers: React.ReactNode }>

type FCP = XOR<{ open?: boolean }, { path?: string }> & Base

export type { FCP }
