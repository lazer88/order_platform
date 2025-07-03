import { Cell, Edge, Shape } from '@antv/x6'
import { Attr } from '@antv/x6/es/registry'
import { Graph } from './graph'
import { Selection } from '@antv/x6-plugin-selection'
import { Snapline } from '@antv/x6-plugin-snapline'
import { Keyboard } from '@antv/x6-plugin-keyboard'
import { Clipboard } from '@antv/x6-plugin-clipboard'
import { History } from '@antv/x6-plugin-history'
import { MiniMap } from '@antv/x6-plugin-minimap'
import { Typography, message } from '@shared/deps/antd'
import { config } from './config'
import { DfsConfig, OutputInfo, PayInfo } from './interface'
import lodash from '@shared/deps/lodash'
import themeConfigToken from '@/const/theme-config-token'
import React from '@shared/deps/react'
import Template from '@/components/template'

const graphShortcutKeys = (graph: Graph) => {
	const list = ['takeOrderApproval'] // 不允许删除的节点code
	const onSelectHandler = (key: 'copy' | 'cut' | 'removeCells') => {
		const eventName = {
			copy: '复制',
			cut: '剪切',
			removeCells: '删除'
		}
		const cells: Cell<Cell.Properties>[] = []
		const ers: Cell<Cell.Properties>[] = []
		graph.getSelectedCells().forEach(cel => {
			const { shape, data } = cel
			const { code } = data ?? {}
			if (shape !== 'event' && !(shape === 'activity' && list.includes(code))) {
				cells.push(cel)
			} else {
				ers.push(cel)
			}
		})
		if (ers.length) {
			const names = ers
				.map(cel => config[cel.data?.code]?.name)
				.filter(Boolean)
				.join('、')
			message.error(`${names}为固定节点，不允许${eventName[key]}`)
		}
		if (cells.length) {
			graph[key](cells)
		}
	}
	// #region 快捷键与事件
	graph.bindKey(['meta+c', 'ctrl+c'], () => {
		onSelectHandler('copy')
		return false
	})
	graph.bindKey(['meta+x', 'ctrl+x'], () => {
		onSelectHandler('cut')
		return false
	})
	graph.bindKey(['meta+v', 'ctrl+v'], () => {
		if (!graph.isClipboardEmpty()) {
			const cells = graph.paste({ offset: 32 })
			graph.cleanSelection()
			graph.select(cells)
		}
		return false
	})

	// undo redo
	graph.bindKey(['meta+z', 'ctrl+z'], () => {
		if (graph.canUndo()) {
			graph.undo()
		}
		return false
	})
	graph.bindKey(['meta+shift+z', 'ctrl+shift+z'], () => {
		if (graph.canRedo()) {
			graph.redo()
		}
		return false
	})

	// select all
	graph.bindKey(['meta+a', 'ctrl+a'], e => {
		const nodes = graph.getNodes()
		e.preventDefault()
		if (nodes) {
			graph.select(nodes)
		}
	})

	// delete
	graph.bindKey(['delete', 'backspace'], () => {
		onSelectHandler('removeCells')
	})

	// zoom
	graph.bindKey(['ctrl+1', 'meta+1'], () => {
		const zoom = graph.zoom()
		if (zoom < 1.5) {
			graph.zoom(0.1)
		}
	})
	graph.bindKey(['ctrl+2', 'meta+2'], () => {
		const zoom = graph.zoom()
		if (zoom > 0.5) {
			graph.zoom(-0.1)
		}
	})
}

const getEdges = (list: Cell.Properties[], source: 'source' | 'target', target: 'source' | 'target') => {
	const edges = list.reduce<Record<string, string[]>>((obj, col) => {
		const _source = col[source]?.cell
		const _target = col[target]?.cell
		if (_source && _target) {
			obj[_source] = [...(obj[_source] ?? []), _target]
		}
		return obj
	}, {})

	return edges
}

const dfs = (config: DfsConfig) => {
	const { result = [], edges, path = [], forReject, key } = config
	if (key) {
		if (path.includes(key)) {
			if (forReject) {
				result.push([...path, key])
			}
		} else {
			path.push(key)
			if (edges[key]) {
				edges[key].map(key => {
					dfs({ result, edges, path: [...path], forReject, key })
				})
			} else {
				result.push(path)
			}
		}
	}
	return result
}

// 连接线自定义规则
const validateEdge: (
	this: Graph,
	args: {
		edge: Edge
		type: Edge.TerminalType
		previous: Edge.TerminalData
	}
) => boolean = function (this, args) {
	const { cell: source, port: sourcePort } = args.edge.source as { cell: string; port: string }
	const { cell: target, port: targetPort } = args.edge.target as { cell: string; port: string }
	const { cells } = this.toJSON()
	const { shape: sshape, data: sdata } = cells.find(cel => cel.id === source) ?? {}
	const { shape: tshape, data: tdata } = cells.find(cel => cel.id === target) ?? {}
	const { code: scode } = sdata ?? {}
	const { code: tcode } = tdata ?? {}
	const edges = getEdges(cells, 'source', 'target')
	const redges = getEdges(cells, 'target', 'source')
	const sort = [
		['start', 'takeOrderApproval', 'submitDeliveryOrder', 'deliveryOrderApproval', 'delivery', 'receive'],
		[
			'start',
			'takeOrderApproval',
			'submitDeliveryOrder',
			'deliveryOrderApproval',
			'submitDeliveryOrder',
			'deliveryOrderApproval',
			'delivery',
			'receive'
		]
	]
	const getCellById = (id: string) => cells.find(cel => cel.id === id) ?? {}
	const text = (text?: React.ReactNode) => <span style={{ color: themeConfigToken.colorPrimary }}>{text ?? ''}</span>
	const check = {
		get repeat() {
			return { exist: scode === tcode, msg: '临近节点禁止重复' }
		},
		get for() {
			const sourceLinks = dfs({ edges: redges, forReject: true, key: source ?? '' }).map(list => list.reverse())
			const targetLinks = dfs({ edges, forReject: true, key: target ?? '' })
			const links: string[][] = lodash.flatMap<string[], string[]>(sourceLinks, s =>
				lodash.flatMap(targetLinks, t => [[...s, ...t]])
			)
			const exist = links.some(list =>
				Object.values(
					list.reduce<Record<string, number>>((record, id) => {
						if (record[id]) record[id] += 1
						else record[id] = 1
						return record
					}, {})
				).some(n => n > 1)
			)
			return { exist, msg: '链路不允许循环' }
		},

		// get sort() {
		// 	const sourceLinks = dfs({ edges: redges, forReject: true, key: source ?? '' }).map(list => list.reverse())
		// 	const targetLinks = dfs({ edges, forReject: true, key: target ?? '' })
		// 	const links: string[][] = lodash.flatMap<string[], string[]>(sourceLinks, s =>
		// 		lodash.flatMap(targetLinks, t => [[...s, ...t]])
		// 	)
		// 	const grouping: Cell.Properties[][] = links.map(list => list.map(id => getCellById(id)))
		// 	// 取出排序规则中存在的code
		// 	const codes: string[][] = grouping.map(arr => {
		// 		return arr.map(cel => cel.data?.code).filter(code => sort.some(l => l.includes(code ?? '')))
		// 	})
		// 	const rule = (rules: string[][], list: (string | undefined)[]) => {
		// 		const array: string[] = list.reduce<string[]>((arr, code, index) => {
		// 			// filter先去除index对应下code的重复项、再使用Set去重其他code
		// 			const key = Array.from(
		// 				new Set(list.filter((_code, _index) => (code === _code ? index === _index : true)))
		// 			).join()
		// 			if (!arr.some(k => k === key)) {
		// 				arr.push(key)
		// 			}
		// 			return arr
		// 		}, [])
		// 		// 过滤链路中不存在于排序中的code
		// 		const sort = rules.map(key => key.filter(code => list.includes(code)).join())
		// 		console.log(array, sort)
		// 		return !sort.some(key => array.some(_key => _key === key)) || sort.length === 0
		// 	}
		// 	return {
		// 		exist: codes.some(list => rule(sort, list)),
		// 		get msg() {
		// 			const names = sort.map((list, index) => (
		// 				<span key={index}>
		// 					<Template open={index !== 0}>
		// 						<br />
		// 					</Template>
		// 					[{text(list.map(code => config[code].name).join('、'))}]
		// 				</span>
		// 			))
		// 			return (
		// 				<>
		// 					排序规则错误、请按以下规则进行排序
		// 					<br />
		// 					{names}
		// 				</>
		// 			)
		// 		}
		// 	}
		// },
		get source() {
			return {
				exist: sshape !== 'event' && !redges[source],
				msg: <>来源节点[{text(config[scode]?.name)}]未加入链路</>
			}
		},
		get before() {
			const { name, before } = config[tcode] ?? {}
			if (before?.length) {
				const linksSource = dfs({ edges: redges, forReject: true, key: source ?? '' }).map(list =>
					list.reverse()
				)
				const list = linksSource.map(l => l.map(id => getCellById(id).data?.code))
				return {
					exist: list.some(l => l.some(code => !before.includes(code))),
					get msg() {
						const l = list.find(l => l.some(code => !before.includes(code)))
						const code = l?.find(code => !before.includes(code))
						return (
							<>
								[{text(config[code].name)}]节点不在[{text(name)}]节点来源范围(
								{text(before?.map(code => config[code]?.name).join('、'))})内
							</>
						)
					}
				}
			}
		},
		get necesBefore() {
			const { necesBefore } = config[tcode] ?? {}
			if (necesBefore?.length) {
				let nodeIndex = 0
				let nodeName = ''
				const sourceLinks = dfs({ edges: redges, forReject: true, key: source ?? '' }).map(list =>
					list.reverse()
				)
				const e = sourceLinks.some((list, index) => {
					const codes = list.map(id => getCellById(id).data?.code)
					return necesBefore.some(code => {
						const e = !codes.includes(code)
						nodeIndex = index + 1
						nodeName = config[code]?.name ?? ''
						return e
					})
				})
				return {
					exist: e,
					get msg() {
						const tname = config[tcode]?.name ?? ''
						return (
							<>
								目标节点[{text(tname)}]链路({text(nodeIndex)})缺少前置条件[
								{text(nodeName)}]
							</>
						)
					}
				}
			}
		},
		get direct() {
			const { name, direct } = config[tcode] ?? {}
			return {
				exist: direct && !direct.includes(scode),
				get msg() {
					return (
						<>
							[{text(config[scode]?.name)}]节点不在[{text(name)}]节点来源范围（
							{text(direct?.map(code => config[code]?.name).join('、'))}）内
						</>
					)
				}
			}
		},
		get affter() {
			const { name, after } = config[scode] ?? {}
			const { name: tname } = config[tcode] ?? {}
			return {
				exist: after && !after?.includes(tcode),
				get msg() {
					return (
						<>
							[{text(tname)}]节点不在[{text(name)}]节点目标节点范围内
						</>
					)
				}
			}
		},
		get expand() {
			const { length: sl } = edges[source]
			const { length: tl } = redges[target]
			const s = sshape === 'activity' && sl > 1
			const t = tshape === 'activity' && tl > 1
			return {
				exist: s || t,
				get msg() {
					const name = s ? config[scode]?.name : t ? config[tcode]?.name : ''
					return `${name}不可拓展链路`
				}
			}
		},
		get port() {
			const exist = cells
				.filter(col => col.id !== args.edge.id)
				.some(col => {
					const sourceEqual = col.source?.cell === source && col.source?.port === sourcePort
					const targetEqual = col.tatget?.cell === target && col.tatget?.port === targetPort
					return sourceEqual || targetEqual
				})
			return {
				exist,
				msg: '连接桩只允许连接一次'
			}
		}
	}
	if (Object.values(check).some(col => col?.exist)) {
		const { msg } = Object.values(check).find(col => col?.exist) ?? {}
		message.error(msg)
		return false
	} else {
		return true
	}
}

// 初始化画布
const initGraph = () => {
	return new Promise<Graph>(reslove => {
		const container = document.getElementById('container')
		const graphContainer = document.createElement('div')
		container?.appendChild(graphContainer)
		const graph = new Graph({
			container: graphContainer,
			height: Math.max(window.innerHeight - 465, 420),
			grid: true,
			panning: {
				enabled: true,
				modifiers: ['ctrl', 'meta']
			},
			mousewheel: {
				enabled: true,
				zoomAtMousePosition: true,
				modifiers: ['ctrl', 'meta'],
				minScale: 0.5,
				maxScale: 3
			},
			connecting: {
				snap: {
					radius: 30
				},
				allowBlank: false,
				allowLoop: false,
				allowNode: false,
				allowEdge: false,
				allowMulti: false,
				router: 'manhattan',
				connector: {
					name: 'rounded',
					args: {
						radius: 8
					}
				},
				createEdge() {
					return new Shape.Edge({
						shape: 'bpmn-edge',
						attrs: {
							line: {
								stroke: '#A2B1C3',
								strokeWidth: 2
							}
						}
					})
				},
				validateEdge
			}
		})

		window.onresize = () => {
			graph.resize(Math.max(window.innerWidth - 360, 1080), Math.max(window.innerHeight - 465, 420))
			graph.zoomToFit({ padding: 10, maxScale: 1 })
		}

		// #region 使用插件
		graph
			.use(
				new Selection({
					rubberband: true,
					showNodeSelectionBox: true,
					showEdgeSelectionBox: true
				})
			)
			.use(new Snapline())
			.use(new Keyboard())
			.use(new Clipboard())
			.use(new History())
			.use(new MiniMap({ container: container!, width: 180, height: 90 }))

		// 控制连接桩显示/隐藏
		const showPorts = (ports: NodeListOf<SVGElement>, show: boolean) => {
			const { cells } = graph.toJSON()
			const portSet = cells.reduce((set, cel) => {
				if (cel.source?.cell && cel.source?.port) {
					set.add(cel.source?.port)
				}
				if (cel.target?.cell && cel.target?.port) {
					set.add(cel.target?.port)
				}
				return set
			}, new Set<string>())
			for (let i = 0, len = ports.length; i < len; i += 1) {
				const _port = ports[i].getAttribute('port')
				ports[i].style.visibility = show && !portSet.has(_port ?? '') ? 'visible' : 'hidden'
			}
		}

		graph.on('node:mouseenter', () => {
			const ports = graphContainer.querySelectorAll('.x6-port-body') as NodeListOf<SVGElement>
			showPorts(ports, true)
		})
		graph.on('node:mouseleave', () => {
			const ports = graphContainer.querySelectorAll('.x6-port-body') as NodeListOf<SVGElement>
			showPorts(ports, false)
		})

		graphShortcutKeys(graph)

		reslove(graph)
	})
}

// 节点数据转换为后端接口数据规则
const cellsHandler = (cells?: Cell.Properties[]): OutputInfo => {
	const nodeEdgeList = cells
		?.filter(cel => cel.shape === 'bpmn-edge')
		.map(cel => ({
			sourceNodeUniqueId: cel.source?.cell,
			targetNodeUniqueId: cel.target?.cell,
			value: cel.data?.condition
		}))
	const nodeList = cells
		?.filter(cel => cel.shape !== 'bpmn-edge')
		.map(cel => {
			const { id, position, data } = cel
			const { code, check, ...value } = data ?? {}
			const nodeConfigList: {}[] = Object.keys(value).map(key => {
				const fieldValue = value[key] instanceof Array ? value[key].join() : value[key]
				return {
					fieldCode: key,
					fieldValue
				}
			})
			return {
				uniqueId: id,
				nodePosition: position,
				nodeCode: code === 'gateway' ? 'businessForm' : code,
				nodeConfigList
			}
		})
	return { nodeEdgeList, nodeList }
}

// 提交处理逻辑
const submitHandler = (graph?: Graph) => {
	return new Promise<any>((resolve, reject) => {
		const { cells } = graph?.toJSON() ?? {}
		const { id: start } = cells?.find(cel => cel.data?.code === 'start') ?? {}
		const edges = getEdges(cells ?? [], 'source', 'target')

		const check = {
			get connect() {
				const info = cells?.reduce<Partial<{ id: string; shape: string; name: string }>[]>((list, cel) => {
					const { id, shape, data, attrs } = cel
					const { code } = data ?? {}
					const source = cells.some(cel => cel.target?.cell === id)
					const target = cells.some(cel => cel.source?.cell === id)
					const is = ['activity', 'gateway'].includes(shape ?? '') && source && target
					const start = shape === 'event' && code === 'start' && target
					const end = shape === 'event' && code === 'receive' && source
					const name = attrs?.text?.text?.toString() ?? config[code]?.name ?? ''
					if (shape !== 'bpmn-edge' && !(is || start || end)) {
						list.push({ id, shape, name })
					}
					return list
				}, [])
				return {
					exist: !!info?.length,
					nodes: info,
					get msg() {
						const msg = info?.map(col => col.name)?.join('、')
						return (
							<>
								[<Typography.Link>{msg}</Typography.Link>]节点未接入链路
							</>
						)
					}
				}
			},
			get submit() {
				const info = cells?.reduce<Partial<{ id: string; shape: string; name: string }>[]>((list, cel) => {
					const { id, shape, data, attrs } = cel ?? {}
					const { code, check } = data ?? {}
					const isOpenActivity = shape === 'activity' && config[code].info
					const name = attrs?.text?.text?.toString() ?? config[code]?.name ?? ''
					if (shape === 'gateway' && check) {
						const arr = cells.filter(cel => cel.source?.cell === id)
						arr.forEach(cel => {
							const { id, shape, data } = cel
							const { check } = data ?? {}
							if (!check) {
								list.push({ id, shape, name: `流程线` })
							}
						})
					}
					if ((isOpenActivity || shape === 'gateway') && !check) {
						list.push({ id, shape, name })
					}
					return list
				}, [])
				return {
					exist: !!info?.length,
					nodes: info,
					get msg() {
						const msg = info?.map(col => col.name)?.join('、')
						return (
							<>
								[<Typography.Link>{msg}</Typography.Link>]未配置，请配置
							</>
						)
					}
				}
			},
			get pay() {
				const grouping = dfs({ edges, key: start ?? '' }).map(list =>
					list.map(id => cells?.find(cel => cel.id === id))
				)
				const info = grouping.reduce<{ index: number; info: Partial<PayInfo>[] }[]>((page, list, index) => {
					const info = list.reduce<Partial<PayInfo>[]>((_list, cel) => {
						const { id, shape, data } = cel ?? {}
						const { code, paymentRatio } = data ?? {}
						const name = config[code]?.name
						if (code === 'pay') {
							_list?.push({ id, shape, name, paymentRatio })
						}
						return _list
					}, [])
					const n = info.reduce((a, b) => lodash.round(a + (b.paymentRatio ?? 0), 2), 0)
					if (info.length && n !== 100) {
						page.push({ index, info })
					}
					return page
				}, [])
				return {
					exist: !!info.length,
					nodes: lodash.flatMap(info.map(list => list.info)),
					get msg() {
						return (
							<>
								{info.map((col, index) => {
									const n = col.info.reduce((a, b) => lodash.round(a + (b.paymentRatio ?? 0), 2), 0)
									return (
										<>
											<Template open={index !== 0}>、</Template>
											链路[<Typography.Link>{col.index + 1}</Typography.Link>]支付比例
											<Typography.Link>{n}%</Typography.Link>
										</>
									)
								})}
								， 支付比例需等于100%
							</>
						)
					}
				}
			},
			get businessForm() {
				const nodes: Cell.Properties[] =
					cells?.reduce<Cell.Properties[]>((list, cel, index) => {
						const result = cells.some((_col, _index) => {
							return (
								cel.data?.code === 'gateway' &&
								_col.data?.businessForm === cel.data?.businessForm &&
								_index !== index
							)
						})
						if (result) {
							list.push(cel)
						}
						return list
					}, []) ?? []
				return {
					nodes,
					exist: nodes.length,
					msg: '配置错误，链路中存在相同业务形态。'
				}
			},
			get links() {
				const nodes: Cell.Properties[] = []
				const exist = Object.values(edges).some(col => {
					const l = col.length > 1
					if (l) {
						const list: (Cell.Properties | undefined)[] = col.map(id =>
							cells?.find(_col => _col.target?.cell === id)
						)
						const some = (list: (Cell.Properties | undefined)[]) => {
							return list.some((item, index) => {
								const is = list.findIndex(i => i?.data?.condition === item?.data?.condition) !== index
								if (is) {
									const { id, shape } = item ?? {}
									nodes.push({ id, shape, name: '流程线' })
								}
								return is
							})
						}
						return some(list)
					}
				})
				return {
					nodes,
					exist,
					msg: '配置错误，业务形态中的条件重复。'
				}
			}
		}

		const { exist, nodes, msg } = Object.values(check).find(col => col.exist) ?? {}
		if (exist) {
			nodes?.forEach(col => {
				const body = {
					fill: '#ffe9e9',
					stroke: 'red'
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
							stroke: 'red'
						}
					}
				}[col.shape ?? ''] as Attr.CellAttrs
				if (attrs) {
					graph?.getCellById(col.id ?? '')?.setAttrs({ ...(attrs ?? {}) })
				}
			})
			reject(msg)
		} else {
			resolve(cellsHandler(cells))
		}
	})
}

export { getEdges, dfs, initGraph, cellsHandler, submitHandler }
