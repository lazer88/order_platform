import React, { useState, MouseEvent, useEffect, useRef } from '@shared/deps/react'
import { Graph, Node } from '@antv/x6'
import { Dnd } from '@antv/x6-plugin-dnd'
import { Icons, list } from './config'
import style from '../style.module.scss'

interface FCP {
	graph?: Graph
}

const index: React.FC<FCP> = props => {
	const dndRef = useRef<HTMLDivElement>(null)
	const [dnd, setDnd] = useState<Dnd>()
	const onDragStart = (e: MouseEvent, info: {}) => {
		const node = props.graph?.createNode(info) ?? ({} as Node)
		dnd?.start(node, e.nativeEvent)
	}

	useEffect(() => {
		if (props.graph) {
			const dnd = new Dnd({
				target: props.graph,
				scaled: false,
				dndContainer: dndRef.current!
			})
			setDnd(dnd)
		}
	}, [props.graph])

	return (
		<div className={style.stencil}>
			<h3 className={style.title}>可配置节点</h3>
			<div className={style.page} ref={dndRef}>
				{list.map(cel => {
					const { svg, node } = cel
					const { code } = node.data
					return (
						<div onMouseDown={e => onDragStart(e, node)} data-code={code} key={code}>
							<Icons component={svg} />
						</div>
					)
				})}
			</div>
		</div>
	)
}

export default React.memo(index)
