import React, { useMemo } from 'react'
import { WidgetProps } from '@/components/form-render'

interface FCP extends WidgetProps {
	render: (value: any) => string
	filterSensitive: (value: any) => string
}

const Index: React.FC<FCP> = props => {
	const { sensitive } = props.addons.globalProps ?? {}
	const value = useMemo(() => {
		const { value, render, filterSensitive } = props
		if (sensitive && typeof filterSensitive === 'function') {
			return filterSensitive(value)
		} else if (value instanceof Object) {
			return render ? render(value) : JSON.stringify(value)
		}
		return render ? render(value) : value
	}, [sensitive, props.value])
	return <>{value}</>
}

export default Index
