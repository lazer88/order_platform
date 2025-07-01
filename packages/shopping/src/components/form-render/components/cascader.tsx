import { Cascader } from 'antd'
import type { WidgetProps } from '../index'

export default (props: WidgetProps) => {
	return (
		<div>
			<Cascader {...props} />
		</div>
	)
}
