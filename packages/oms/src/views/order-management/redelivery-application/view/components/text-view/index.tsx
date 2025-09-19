import React, { useContext, useMemo } from '@shared/deps/react'
import { ViewContext } from '../../config'
import { WidgetProps } from '@/components/form-render'
import Template from '@/components/template'

interface FCP extends WidgetProps {
	defaultValue: (value: any) => string
	handler: ((value: any) => string) | string
	viewWidget: (value: any) => React.ReactNode
}

const getValue = (value: any): any => {
	if (value instanceof Array) {
		return value.join('')
	} else if (value instanceof Object) {
		return Object.values(value)
			.map(item => getValue(item))
			.join('')
	} else {
		return value
	}
}

const Index: React.FC<Partial<FCP>> = props => {
	const { value, defaultValue, viewWidget } = props
	const { view } = useContext(ViewContext)
	const fillers = useMemo(() => {
		const content = defaultValue?.(value) ?? value
		return viewWidget?.(content) ?? content
	}, [defaultValue, value, viewWidget])

	const content = useMemo(() => {
		const text = getValue(value)
		return viewWidget?.(text) ?? text
	}, [viewWidget, value])

	return (
		<div>
			<Template open={view} fillers={fillers}>
				{content}
			</Template>
		</div>
	)
}

export default Index
