import { getTicket } from '@/api/common/compoents/report'
import { useMemoizedFn } from 'ahooks'
import React, { useEffect, useRef } from 'react'

const urls: Record<string, string> = {
	qa: 'https://datav.gree.com/bi/crm_admin/MonthPlanReportManage?applicationid=1000000524020698&showNav=0',
	uat: 'https://uat-di.gree.com/bi/crm_admin/crmadmin?applicationid=1000000524020698&showNav=0',
	prod: 'https://di.gree.com/bi/crm_admin/getOpptyMonthPlanReportManage?applicationid=1000000524020698&showNav=0'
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
