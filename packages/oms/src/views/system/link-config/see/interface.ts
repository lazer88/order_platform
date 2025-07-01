import { Cell, Graph } from '@antv/x6'

interface FCP {
	id: number
	version?: number
}

interface State {
	loading: boolean
	graph?: Graph
	name?: string
	linkNodes?: any[]
	open: boolean
	title: string
	nodeInfoConfig?: string[]
	cell?: Cell.Properties
}

interface ConfigInfo {
	fieldCode: string
	fieldValue: string
}

interface NodeDetail {
	id: string
	nodeCode: string
	nodeName: string
	nodeConfigList: ConfigInfo[]
	position: {
		x: number
		y: number
	}
}

interface EdgeInfo {
	linkVersionNodeId: string
	targetLinkVersionNodeId: string
	value: number
}
interface LinkInfo {
	linkVersionId: number
	name: string
	conditionConfigVOList: ConfigInfo[]
	version: string
	nodeDetailVOList: NodeDetail[]
	nodeEdgeList: EdgeInfo[]
}

export type { FCP, State, NodeDetail, LinkInfo }
