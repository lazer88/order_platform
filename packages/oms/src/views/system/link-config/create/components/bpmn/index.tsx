import useLocation from '@/hooks/use-location'
import React, { useContext, useEffect, useImperativeHandle, useRef, useState } from '@shared/deps/react'
import { Graph, Cell, Edge } from '@antv/x6'
import { Attr } from '@antv/x6/es/registry'
import data from './data.json'
import style from './style.module.scss'
import { config, nodeSize, schema } from './config'
import { initGraph, submitHandler } from './utils'
import type { BpmnRefProps, FCP, State } from './interface'
import Drawer from '@/components/drawer'
import FormRender, { FormInstance } from '@/components/form-render'
import { useSetState, useUpdateLayoutEffect } from '@shared/deps/ahooks'
import Stencil from './stencil'
import { CreateLinkContext } from '../..'

import { Locations } from '../../interface'
import { dict } from '../../config'

export type { BpmnRefProps }

const index = React.forwardRef<BpmnRefProps, FCP>((props, ref) => {
	const form = useRef<FormInstance>(null)
	const { state: HistoryState } = useLocation() as Locations
	const { linkNodes } = useContext(CreateLinkContext)
	const [state, setState] = useSetState<State>({ open: false, proportion: 0 })
	const [graph, setGraph] = useState<Graph | undefined>()

	const init = (data: any[]) => {
		initGraph().then(graph => {
			const cells = data?.map(col => {
				const { shape } = col
				if (shape === 'bpmn-edge') {
					return graph.createEdge({ ...col, router: { name: 'orth' } })
				} else {
					const cols = { ...nodeSize[shape], ...col }
					return graph.createNode(cols)
				}
			})
			graph.resetCells(cells)
			graph.zoomToFit({ padding: 10, maxScale: 1 })
			setGraph(graph)
			onDblClickHandler(graph)
		})
	}

	const onDblClickHandler = (graph: Graph) => {
		const handler = (props: {}) => {
			const { setValues } = form.current ?? {}
			if (setValues) {
				setValues(props)
			} else {
				setTimeout(() => {
					handler(props)
				}, 100)
			}
		}
		graph.on('cell:dblclick', ({ cell, edge }: { cell: Cell.Properties; edge: Edge }) => {
			const { id, shape, data } = cell
			const { cell: sourceId } = (edge?.source as { cell: string }) ?? {}
			const { shape: sourceShape, data: sourceData } = graph.getCellById(sourceId) ?? {}
			const { code, ...sourceValue } = sourceData ?? {}
			const isOpenActivity = shape === 'activity' && config[data?.code].info
			const isOpenEdge = sourceShape === 'gateway' && shape === 'bpmn-edge' && !!Object.keys(sourceValue).length
			if (isOpenActivity || shape === 'gateway' || isOpenEdge) {
				setState({ open: true, cell })
				handler(data)
			}
		})
	}

	const onClose = () => {
		form.current?.resetFields()
		setState({ open: false })
	}

	const onOk = () => {
		form.current?.validateFields().then((value: { condition?: number }) => {
			const { shape, data, source } = state.cell ?? {}
			const { code } = data ?? {}
			const body = {
				stroke: '#503fa6',
				fill: '#f7f5fa'
			}
			const attrs = {
				activity: {
					body
				},
				gateway: {
					body
				},
				'bpmn-edge': {
					line: {
						stroke: '#A2B1C3'
					}
				}
			}[shape ?? ''] as Attr.CellAttrs
			if (shape === 'bpmn-edge') {
				const { data: s_data } = graph?.getCellById(source?.cell) ?? {}
				const { businessForm } = s_data ?? {}
				const { condition } = value
				if (businessForm && condition) {
					const label_a = dict.tool_link_business_form?.[businessForm]
					const label_b = dict.order_delivery_info_type?.[condition]
					const text = `${label_a}=${label_b}`
					state.cell?.setLabels([
						{
							attrs: {
								label: {
									text,
									fill: '#000',
									fontSize: 14,
									textAnchor: 'middle',
									textVerticalAnchor: 'middle',
									pointerEvents: 'none'
								},
								body: {
									ref: 'label',
									stroke: '#cac5e6',
									fill: '#f7f5fa',
									strokeWidth: 2,
									rx: 4,
									ry: 4,
									refWidth: '120%',
									refHeight: '140%',
									refX: '-10%',
									refY: '-20%'
								}
							}
						}
					])
				}
			}
			form.current?.resetFields()
			state.cell?.setData({ ...value, code, check: true }, { overwrite: true })
			state.cell?.setAttrs(attrs)
			setState({ open: false, cell: void 0 })
		})
	}

	useImperativeHandle(ref, () => ({
		submit: () => submitHandler(graph)
	}))

	useUpdateLayoutEffect(() => {
		if (HistoryState?.type === 'update' && linkNodes && graph) {
			const cells = linkNodes
				?.map(col => {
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
				.filter(Boolean)
			graph.resetCells(cells)
			graph.zoomToFit({ padding: 10, maxScale: 1 })
		}
	}, [linkNodes])

	useEffect(() => {
		init(data)
	}, [])

	return (
		<div className={style.bpmn}>
			<Stencil graph={graph} />
			<div id="container" className={style.graph}>
				<h3 className={style.title}>业务链路</h3>
			</div>
			<Drawer title="属性设置" open={state.open} onClose={onClose} onOk={onOk}>
				<FormRender ref={form} schema={schema({ graph, cell: state.cell })} />
			</Drawer>
		</div>
	)
})

export default index
