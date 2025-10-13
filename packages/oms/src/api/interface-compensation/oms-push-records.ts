import React from '@shared/deps/react'
import { ORDER_API, post, put } from '../request'
import { IPushResponse } from '@/views/interface-compensation/oms-push-records/interface'

const getTableInfo = (data: object) => post(`${ORDER_API}/orderInterfaceCompensation/page`, { data })

const setRePush = (ids: React.Key[]) => put<IPushResponse>(`${ORDER_API}/orderInterfaceCompensation/retry/${ids.join(',')}`)

export { getTableInfo, setRePush }
