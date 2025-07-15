import React, { createContext } from '@shared/deps/react'
import Icon from '@ant-design/icons'
import type { CustomIconComponentProps } from '@ant-design/icons/lib/components/Icon'
import { DictHandler } from '@/utils'
import { ColumnsType } from '@shared/deps/antd'
import { StateContextProps, Columns } from './interface'
import { Popover } from '@shared/deps/antd'
import { ObjectMapStructure } from '@/utils/dict.handler'
import Template from '@/components/template'
import Actions from './components/actions'
import Status from './components/status'
import dayjs from '@shared/deps/dayjs'
import store from '@/store'
import { getBusinessSectorListByTenantId } from '@/api/approval'
import { tenantId } from '@/const'

enum TABS_CODE {
	CREATE = 'create',
	APPROVAL = 'approval'
}

const { btnGatherer } = store.getState().counter

const StateContext = createContext<Partial<StateContextProps>>({})

const timer: Partial<{ code: NodeJS.Timeout; clear: () => void }> = {}

const dict = await DictHandler('activiti_approval_status', {
	structure: ObjectMapStructure
})

const STATUS_FONT_COLOR: Record<string, string> = {
	0: '#5790FF',
	1: '#5790FF',
	2: '#45AF2E',
	3: '#F03C3C',
	4: '#F03C3C'
}

const STATUS_FONT_TEXT: Record<string, string> = {
	1: '待审批',
	2: '已审批',
	3: '已驳回'
}

const CreateIcon: React.FC<Partial<CustomIconComponentProps>> = props => {
	const iconSvg = () => (
		<svg width="1em" height="1em" viewBox="0 0 15 15" fill="currentColor">
			<path d="M6.68856 11.4271L3.99938 10.0626C3.16742 9.6608 2.73379 9.99733 3.02792 10.9734C3.02792 10.9734 4.62966 14.8326 4.62126 15L7.02639 13.3726C7.33061 13.0863 7.49028 12.6778 7.40792 12.2492C7.34405 11.9311 7.02303 11.6063 6.68856 11.4271V11.4271ZM13.6619 0.16946L0.463108 6.81122C-0.0932161 7.12096 -0.143638 7.55794 0.286631 7.84424C0.368987 7.89949 0.461428 7.93967 0.555549 7.96813L3.18254 9.01454C3.95064 9.28912 4.60277 9.08486 5.2633 8.59263L11.1745 3.86286C11.3644 3.71051 11.4787 3.87123 11.314 4.00685L6.08014 9.06979C5.86164 9.28242 5.76752 9.59216 5.83475 9.89018C5.89862 10.1848 6.1356 10.3757 6.39948 10.5147L6.63478 10.6202L11.3963 12.8787L11.4451 12.9005C12.0568 13.165 12.7594 12.8201 12.9325 12.1705L12.951 12.0985L14.9444 1.12378C15.2166 0.239778 14.4418 -0.29096 13.6619 0.16946V0.16946Z" />
		</svg>
	)
	return <Icon component={iconSvg} {...props} />
}

const ApprovalIcon: React.FC<Partial<CustomIconComponentProps>> = props => {
	const iconSvg = () => (
		<svg width="1em" height="1em" viewBox="0 0 14 14" fill="currentColor">
			<path d="M5.5 5.3634V3C5.5 2.17157 6.17157 1.5 7 1.5C7.82843 1.5 8.5 2.17157 8.5 3V5.3634C8.5 5.44425 8.5536 5.51531 8.63135 5.53753L11.2747 6.29273C11.704 6.41538 12 6.80777 12 7.25426V7.99995C12 8.55223 11.5523 8.99995 11 8.99995H3C2.44772 8.99995 2 8.55223 2 7.99995V7.2543C2 6.80782 2.29598 6.41543 2.72528 6.29278L5.36865 5.53753C5.4464 5.51531 5.5 5.44425 5.5 5.3634Z" />
			<rect x="2" y="10" width="10" height="2" rx="1" />
		</svg>
	)
	return <Icon component={iconSvg} {...props} />
}

const APPROVAL_STATUS = [
	{
		label: '全部',
		value: void 0
	},
	{
		label: '待审批',
		value: true
	},
	{
		label: '已审批',
		value: false
	}
]

const TABS_LIST = [
	{
		title: '我提交的',
		icon: <CreateIcon />,
		status: [{ label: '全部', value: void 0 }, ...(dict.map.activiti_approval_status ?? [])],
		value: TABS_CODE.CREATE,
		show: `/approval/${TABS_CODE.CREATE}` in btnGatherer
	},
	{
		title: '我审批的',
		icon: <ApprovalIcon />,
		status: APPROVAL_STATUS,
		value: TABS_CODE.APPROVAL,
		show: `/approval/${TABS_CODE.APPROVAL}` in btnGatherer
	}
]

const columns: (config: Partial<{ actionsWidth: number }>) => ColumnsType<Partial<Columns>> = config => {
	const { actionsWidth = 240 } = config
	return [
		{
			width: 70,
			align: 'center',
			title: '序号',
			render: (value, record, index) => {
				return index + 1
			}
		},
		{
			width: actionsWidth,
			title: '操作',
			dataIndex: 'btn',
			render: (_, record) => {
				return <Actions {...record} />
			}
		},
		{
			title: '标题',
			dataIndex: 'processInstanceName',
			ellipsis: {
				showTitle: true
			},
			render: value => {
				return (
					<Popover content={value} placement="topLeft">
						{value}
					</Popover>
				)
			}
		},
		{
			width: 100,
			title: '状态',
			dataIndex: 'status',
			render: value => {
				return <Status code={value} />
			}
		},
		{
			width: 160,
			title: '创建人',
			dataIndex: 'sponsorName',
			ellipsis: {
				showTitle: true
			},
			render: value => {
				return (
					<Popover content={value} placement="topLeft">
						{value}
					</Popover>
				)
			}
		},
		{
			width: 180,
			title: '创建时间',
			dataIndex: 'createdTime',
			render: value => {
				return (
					<Template open={value} fillers={'--'}>
						{dayjs(value).format('YYYY-MM-DD HH:mm:ss')}
					</Template>
				)
			}
		}
	]
}

const getApprovalBusiness = () => {
	const { routes } = store.getState().counter ?? {}
	const approvalBusiness = routes
		?.filter(item => {
			const { path } = item
			return path.startsWith('/approval/') && path.endsWith('/view')
		})
		.map(item => {
			const { path, label } = item
			const [, name] = label.split('-')
			return {
				value: path
					.replace(/^\/approval\//, '')
					.replace(/\/view$/, '')
					.replace(/\-[a-z]/g, (e: string) => e.replaceAll('-', '').toLocaleUpperCase()),
				label: name
			}
		})
	return new Promise<Partial<{ id: number; label: string; value: string }>[]>(resolve => {
		getBusinessSectorListByTenantId(tenantId)
			.then(({ data }) => {
				const list = approvalBusiness.reduce<Partial<{ id: number; label: string; value: string }>[]>(
					(prev, item) => {
						const { value } = item
						const business = data.find((b: { id: number; code: string }) => b.code === value)
						if (business) {
							const { id, businessSectorName } = business
							prev.push({
								id,
								value,
								label: businessSectorName
							})
						}
						return prev
					},
					[]
				)
				resolve(list)
			})
			.catch(() => resolve([]))
	})
}

const BusinessSectorList = await getApprovalBusiness()

export {
	StateContext,
	timer,
	dict,
	STATUS_FONT_COLOR,
	STATUS_FONT_TEXT,
	TABS_LIST,
	TABS_CODE,
	columns,
	BusinessSectorList
}
