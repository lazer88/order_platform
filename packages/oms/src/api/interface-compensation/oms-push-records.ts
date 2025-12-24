import React from '@shared/deps/react'
import { ORDER_API, post, put } from '../request'

const getTableInfo = (data: object) => post(`${ORDER_API}/orderInterfaceCompensation/page`, { data })

const getDeailTableInfo = (data: object) =>
	post(`${ORDER_API}/orderInterfaceCompensation/deliveryPlanItemPage`, { data })

const setRePush = <T = any>(ids: React.Key[]) =>
	put<T>(`${ORDER_API}/orderInterfaceCompensation/retry/${ids.join(',')}`)

export { getTableInfo, getDeailTableInfo, setRePush }
