import React from '@shared/deps/react'
import { ORDER_API, post, put } from '../request'

const getTableInfo = (data: object) => post(`${ORDER_API}/orderInterfaceCompensation/page`, { data })

const setRePush = (ids: React.Key[]) => put(`${ORDER_API}/orderInterfaceCompensation/retry/${ids.join(',')}`)

export { getTableInfo, setRePush }
