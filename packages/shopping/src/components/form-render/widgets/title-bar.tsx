import { useEffect } from '@shared/deps/react'
import { WidgetProps } from '../index'

const Index: React.FC<WidgetProps> = props => {
	const { id, name, label, addons, suffix, nodeId, readOnly, schema, style } = props
	const SuffixElement = suffix || (() => <></>)
	useEffect(() => {
		if (!(schema?.readOnlyWidget && readOnly)) {
			const { setSchemaByPath } = addons
			setSchemaByPath(id, { readOnly: false })
		}
	}, [])
	return (
		<div id={nodeId} className="title-bar" style={{ ...style }}>
			<div className="title-bar-name">
				<span>{label ?? name}</span>
			</div>
			<div className="title-bar-suffix">
				<SuffixElement {...props} />
			</div>
		</div>
	)
}

export default Index
