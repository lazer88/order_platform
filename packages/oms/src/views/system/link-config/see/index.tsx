import React, { useEffect, useRef, useState } from '@shared/deps/react'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { useNavigate } from 'react-router-dom'
import { Button, Spin } from '@shared/deps/antd'
import { useSetState } from '@shared/deps/ahooks'
import { schema, getLinkInfo } from './config'
import { FCP, LinkInfo, State } from './interface'
import { initGraph, linkInfoHandler } from './utils'
import FormRender, { FormInstance, WidgetProps } from '@/components/form-render'
import AuthWrapper from '@/components/auth-wrapper'
import Drawer from '@/components/drawer'
import ReactBus from '@/utils/react-bus'
import modules from './index.module.scss'
import { config, nodeSize, schema as atrSchema } from '../create/components/bpmn/config'
import { Cell, Edge, Graph } from '@antv/x6'
import { dict } from '../create/config'

const paymentRatioReadOnly: React.FC<WidgetProps> = props => {
	return <>{props.value}%</>
}

const Index: React.FC<FCP> = props => {
	const formRef = useRef<FormInstance>(null)
	const atrConfigRef = useRef<FormInstance>(null)
	const navigate = useNavigate()
	const [state, setState] = useSetState<State>({ loading: true, open: false, title: '' })
	const [graph, setGraph] = useState<Graph>()

	const onUpdateClick = () => {
		ReactBus.$emit('closeCurrentPage')
		navigate(toAdminPath('/system/link-config/update'), { state: { ...props, type: 'update' } })
	}

	const onDblClickHandler = (graph: Graph) => {
		const handler = (props: {}) => {
			const { getSchemaByPath, setValues, setSchemaByPath } = atrConfigRef.current ?? {}
			if (setValues) {
				setValues(props)
			} else {
				setTimeout(() => {
					handler(props)
				}, 100)
			}
		}
		graph.on('cell:dblclick', ({ cell, edge }: { cell: Cell.Properties; edge: Edge }) => {
			const { shape, data } = cell
			const { cell: sourceId } = (edge?.source as { cell: string }) ?? {}
			const { data: sourceData } = graph.getCellById(sourceId) ?? {}
			const { code, ...sourceValue } = sourceData ?? {}
			const isOpenActivity = shape === 'activity' && config[data?.code].info
			const isOpenEdge = shape === 'bpmn-edge' && !!Object.keys(sourceValue).length
			if (isOpenActivity || shape === 'gateway' || isOpenEdge) {
				setState({ open: true, cell })
				handler(data)
			}
		})
	}

	const init = () => {
		initGraph().then(graph => {
			getLinkInfo<LinkInfo | null>(props.id, props.version)
				.then(({ data }) => {
					const { name } = data ?? {}
					const { linkInfo, linkNodes } = linkInfoHandler(data, 'see')
					const cells = linkNodes?.map(col => {
						const { shape, data, source } = col
						if (shape === 'bpmn-edge') {
							const { data: s_data } = linkNodes.find(col => col.id === source) ?? {}
							const { businessForm } = s_data ?? {}
							const { condition } = data
							if (businessForm && condition) {
								const label_a = dict.tool_link_business_form?.[businessForm]
								const label_b = dict.order_delivery_info_type?.[condition]
								const label = `${label_a}=${label_b}`
								return graph.createEdge({ ...col, label, router: { name: 'orth' } })
							}
							return graph.createEdge({ ...col, router: { name: 'orth' } })
						} else {
							const cols = { ...nodeSize[shape], ...col }
							return graph.createNode(cols)
						}
					})
					graph.resetCells(cells)
					graph.zoomToFit({ padding: 10, maxScale: 1 })
					formRef.current?.setValues(linkInfo)
					onDblClickHandler(graph)
					setGraph(graph)
					setState({ name })
				})
				.finally(() => {
					setState({ loading: false })
				})
		})
	}

	const onClose = () => {
		setState({ open: false })
        atrConfigRef.current?.resetFields()
	}

	useEffect(() => {
		init()
	}, [])
	return (
		<div className={modules.line_config_see}>
			<Spin spinning={state.loading}>
				<div className="title">
					<h3 className="name">{state.name}</h3>
					<AuthWrapper permissionId={props.version ? '' : `/system/link-config/update`}>
						<Button type="primary" onClick={onUpdateClick}>
							编辑
						</Button>
					</AuthWrapper>
				</div>
				<FormRender ref={formRef} schema={schema} />
				<div id="container"></div>
			</Spin>
			<Drawer title="属性设置" open={state.open} footer={false} onClose={onClose}>
				<FormRender
					ref={atrConfigRef}
					schema={atrSchema({ graph, cell: state.cell, readOnly: true })}
					widgets={{ paymentRatioReadOnly }}
				/>
			</Drawer>
		</div>
	)
}

export default Index
