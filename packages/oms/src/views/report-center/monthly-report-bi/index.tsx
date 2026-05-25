import { getTicket } from '@/api/common/compoents/report'
import { useMemoizedFn } from 'ahooks'
import React, { useEffect, useRef } from 'react'

const Index: React.FC = () => {
	const container = useRef<HTMLIFrameElement>(null)
	const init = useMemoizedFn(() => {
		getTicket().then(({ data }) => {
			container.current!.src = `${import.meta.env.VITE_SYSTEM_MONTHLY_PLAN_REPORT_URL}&ticket=${data}&showNav=0`
		})
	})
	useEffect(init, [])
	return <iframe ref={container} style={{ display: 'block', borderWidth: 0, width: '100%', height: '100%' }} />
}

export default React.memo(Index)
