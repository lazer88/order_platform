import React, { useContext } from '@shared/deps/react'
import { ViewContext } from '../../config'
import { WidgetProps } from '@/components/form-render'
import Template from '@/components/template'

interface FCP extends WidgetProps {
	defaultValue: (value: any) => string
	handler: ((value: any) => string) | string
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
	const { view } = useContext(ViewContext)
	return (
		<div>
			<Template open={view} fillers={props.defaultValue?.(props.value) ?? props.value}>
				{getValue(props.value)}
			</Template>
		</div>
	)
}

export default Index
