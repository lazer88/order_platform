import { Graph } from '../create/components/bpmn/graph'
import { CompanyProps, companyList, customerList } from '../create/config'
import { LinkInfo, NodeDetail } from './interface'

const linkInfoHandler = (info: LinkInfo | null, status?: 'see') => {
	const { linkVersionId, name, conditionConfigVOList, version, nodeDetailVOList, nodeEdgeList } = info ?? {}
	const linkInfo = conditionConfigVOList?.reduce<Record<string, any>>(
		(obj, item) => {
			const { fieldCode: key, fieldValue: value } = item
			if (key === 'selectChannel') {
				const companyPage: Record<string, string> = {}
				const listHandle: (arr?: CompanyProps[]) => void = arr => {
					arr?.forEach(e => {
						companyPage[e.id] = e.name
						listHandle(e.children)
					})
				}
				listHandle(companyList)
				if (status === 'see') {
					obj[key] = value
						.split(',')
						.map(e => companyPage[e])
						.filter(Boolean)
						.join('、')
				} else {
					obj[key] = value.split(',').map(e => ({
						label: companyPage[e],
						value: Number(e)
					}))
				}
			} else if (key === 'selectCustomer') {
				if (status === 'see') {
					obj[key] = value
						.split(',')
						.map(e => customerList.find(col => col.id == Number(e))?.name)
						.join('、')
				} else {
					obj[key] = value.split(',').map(Number)
				}
			} else if (!isNaN(Number(value))) {
				obj[key] = Number(value)
			} else {
				obj[key] = value
			}
			return obj
		},
		{ linkVersionId, name, version }
	)

	if (linkInfo) {
		linkInfo.useConditions =
			[linkInfo.companyType, linkInfo.selectChannel, linkInfo.customerScale, linkInfo.selectCustomer]
				.map(Boolean)
				.findIndex(b => b) + 1
	}

	const n: Record<string, number> = {}
	const nodes = nodeDetailVOList?.map((col: NodeDetail) => {
		type NodeConfig = Record<string, any>
		const { id, nodeCode: code, nodeName: name, nodeConfigList: config, position } = col
		const nodeInfo: NodeConfig = config?.reduce<NodeConfig>((config, info) => {
			const { fieldCode: key, fieldValue: str } = info
			const n = str ? Number(str) : NaN
			const toArray = ['paymentMethod', 'deliveryMethod']
			if (toArray.includes(key)) {
				config[key] = str?.split(',').map(Number)
			} else if (!isNaN(n)) {
				config[key] = n
			} else {
				config[key] = str ? str : void 0
			}
			console.log(config)
			return config
		}, {})

		const shapeConfig: Record<string, string> = {
			receive: 'event',
			start: 'event',
			businessForm: 'gateway'
		}
		n[code] = (n[code] ?? 0) + 1

		return {
			id,
			shape: shapeConfig[code] ? shapeConfig[code] : 'activity',
			label: name,
			position,
			data: {
				code,
				check: true,
				...nodeInfo
			}
		}
	})
	const edges =
		nodeEdgeList?.map(col => ({
			shape: 'bpmn-edge',
			source: col.linkVersionNodeId,
			target: col.targetLinkVersionNodeId,
			data: {
				check: true,
				condition: Number(col.value)
			}
		})) ?? []
	const linkNodes: any[] = [...(nodes ?? []), ...edges]
	return { linkInfo, linkNodes }
}

const initGraph = () => {
	return new Promise<Graph>(resolve => {
		const container = document.getElementById('container')
		const graph = new Graph({
			container: container!,
			height: Math.max(window.innerHeight - 440, 450),
			grid: true,
			panning: {
				enabled: true,
				modifiers: 'alt'
			},
			interacting: false,
			connecting: {
				snap: {
					radius: 30
				},
				router: 'manhattan',
				connector: {
					name: 'rounded',
					args: {
						radius: 8
					}
				}
			}
		})

		window.onresize = () => {
			graph.resize(Math.max(window.innerWidth - 212, 1228), Math.max(window.innerHeight - 440, 450))
			graph.zoomToFit({ padding: 10, maxScale: 1 })
		}
		resolve(graph)
	})
}

export { linkInfoHandler, initGraph }
