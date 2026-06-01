import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import React, { useEffect, useRef, useState } from '@shared/deps/react'

import { useMemoizedFn } from '@shared/deps/ahooks'
import Element, { ACP } from '@/components/approval'
import Approval from '@/views/order-management/redelivery-application/approval'
import View from '@/views/order-management/redelivery-application/view'

const Index: React.FC = () => {
	const aref = useRef<ACP>(null)
	const navigate = useNavigate()
	const { state: History } = useLocation()
	const [element, setElement] = useState(<Element ref={aref} />)
	const init = useMemoizedFn(() => {
		aref.current?.onAsyncInit?.().then(taskInfo => {
			if (taskInfo) {
				navigate('', { state: { ...History, action: 2 } })
				setElement(<Approval />)
			} else {
				setElement(<View />)
			}
		})
	})
	useEffect(init, [])
	return element
}

export default React.memo(Index)
