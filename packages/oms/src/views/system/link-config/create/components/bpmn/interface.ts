import { Cell, Graph } from '@antv/x6'

interface BpmnRefProps {
	submit: () => Promise<OutputInfo>
}

interface FCP {}

interface State {
	open: boolean
	cell?: Cell.Properties
	proportion: number
}

interface SchemaConfig {
	graph?: Graph
	cell?: Cell.Properties
	readOnly?: boolean
}

interface OutputInfo {
	nodeEdgeList?: {
		sourceNodeUniqueId: string
		targetNodeUniqueId: string
		value: number
	}[]
	nodeList?: {
		uniqueId?: string
		nodePosition: {
			x: number
			y: number
		}
		nodeCode: string
		nodeConfigList: {}[]
	}[]
}

interface DfsConfig {
	edges: Record<string, string[]>
	result?: string[][]
	path?: string[]
	forReject?: boolean
	key: string
}

interface PayInfo {
	id: string
	shape: string
	name: string
	paymentRatio: number
}

export type { BpmnRefProps, FCP, State, SchemaConfig, OutputInfo, DfsConfig, PayInfo }
