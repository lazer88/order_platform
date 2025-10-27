import { getTicket } from '@/api/common/compoents/report'
import { useMemoizedFn } from 'ahooks'
import React, { useEffect, useRef } from 'react'

const urls: Record<string, string> = {
	qa: 'https://datav.gree.com/bi/crm_client/OpptyMonthPlanReportCus?applicationid=1000001686127493&showNav=0',
	uat: 'https://uat-di.gree.com/bi/crm_client/crmcl?applicationid=1000001686127493&showNav=0'
}

const Index: React.FC = () => {
	const container = useRef<HTMLIFrameElement>(null)
	const init = useMemoizedFn(() => {
		getTicket().then(({ data }) => {
			container.current!.src = `${urls[import.meta.env.VITE_APP_ENV]}&ticket=${data}`
		})
	})
	useEffect(init, [])
	return <iframe ref={container} style={{ display: 'block', borderWidth: 0, width: '100%', height: '100%' }} />
}

export default React.memo(Index)
