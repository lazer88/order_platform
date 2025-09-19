import { useEffect, useContext, useState } from '@shared/deps/react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AContext } from '@/components/approval'
import Detail from '../detail/index'
import { PContextProps } from './interface'

export default function index(props: Partial<PContextProps>) {
    const { onUpdateConfig } = props
    const { taskKey, toggle, onAsyncInit } = useContext(AContext)
    const { state } = useLocation()

    useEffect(() => {
		if (state.businessKey) {
			toggle?.()
			onAsyncInit?.()
				.then(() => {
				})
				.finally(toggle)
		}
	}, [])

	useEffect(() => {
		const params = taskKey ? {
			okButtonProps: {
				value: undefined,
			},
			cancelButtonProps: {
				value: undefined
			}
		} : {
			okButtonProps: {
				show: false
			},
			cancelButtonProps: {
				value: '关闭'
			}
		}
		onUpdateConfig?.(params)
	}, [taskKey])

    return (
        <Detail type='approve'/>
    )
}