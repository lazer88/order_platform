import Link from '@/components/link'
import useNavigate from '@/hooks/use-navigate'
import { SchemaBase } from '@/components/form-render'
import { CN_BOOLEAN, ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { ColumnsType, BaseType } from '@shared/deps/antd'
import { Item } from './interface'
import { message, Popconfirm, Space, Typography } from '@shared/deps/antd'
import { NavigateFunction } from 'react-router-dom'
import { useSetState } from '@shared/deps/ahooks'
import { TableContext } from '@/components/table-render'
import { setApplicationCancel } from '@/api/order-management/less-than-truckload'
import Template from '@/components/template'
import Progress from '@/views/approval/components/progress'
import dayjs from '@shared/deps/dayjs'
import React, { useContext } from '@shared/deps/react'
import { getBtnJurisdiction, getProgressKeyOfConfig } from '@/utils/common'
import DictHandler, { STRUCTURE } from '@/utils/dict.handler'
// import { STATUS_TYPE_MAP } from '../redelivery-application/config'
// import { rootOrgTree } from '@/views/order-management/shipment-tracking/compoents/delivery'
import themeConfigToken from '@/const/theme-config-token'
import { getTreesFromUsageScenario } from '@/api/order-management/shipment-tracking'

const dict = await DictHandler(
	`order_warehouse_info,order_delivery_plan_item_status,order_delivery_type,order_delivery_method,order_issue_status,order_issue_type`,
	{ structure: STRUCTURE.OBJECT_MAP }
)

const orderDeliveryDetailStatusColorMapping: Record<string, string> = {
	73: themeConfigToken.colorWarning,
	81: themeConfigToken.colorWarning,
	82: themeConfigToken.colorWarning,
	83: themeConfigToken.colorWarning,
	133: themeConfigToken.colorWarning,
	134: themeConfigToken.colorSuccess,
	135: themeConfigToken.colorPrimary,
	136: themeConfigToken.colorPrimary,
	137: themeConfigToken.colorSuccess,
	142: themeConfigToken.colorPrimary
}
const rootOrgTreeHandler = () => {
	return new Promise(resolve => {
		getTreesFromUsageScenario({ rangeType: 1 })
			.then(({ data }) => {
				resolve(data)
			})
			.catch(() => {
				resolve([])
			})
	})
}

const rootOrgTree = await rootOrgTreeHandler()
const properties: SchemaBase['properties'] = {
	orderCodeLike: {
		type: 'string',
		title: '订单号',
		placeholder: '请输入订单号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 20
		}
	},
	orderDeliveryInfoCode: {
		type: 'string',
		title: '发货单号',
		placeholder: '请输入发货单号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 20
		}
	},
	issueStatus: {
		type: 'string',
		title: '下达状态',
		placeholder: '请选择下达状态',
		widget: 'select',
		props: {
			allowClear: true,
			options: dict?.map?.order_issue_status ?? []
		}
	},
	issueType: {
		type: 'string',
		title: '下达类型',
		placeholder: '请选择下达类型',
		widget: 'select',
		props: {
			allowClear: true,
			options: dict?.map?.order_issue_type ?? []
		}
	},
	commodityModelLike: {
		type: 'string',
		title: '型号',
		placeholder: '请输入型号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 32
		}
	},
	commodityCodeLike: {
		type: 'string',
		title: '成品码',
		placeholder: '请输入成品码',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 100
		}
	},
	deliveryPlanItemCode: {
		type: 'string',
		title: '发货计划明细行号',
		placeholder: '请输入发货计划明细行号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 20
		}
	},
	omsOrderItemCodeAllLike: {
		type: 'string',
		title: 'OMS订单行号',
		placeholder: '请输入OMS订单行号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 21
		}
	},
	erpOrderCodeLike: {
		type: 'string',
		title: '销售单号',
		placeholder: '请输入销售单号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 20
		}
	},
	deliveryPlanItemStatus: {
		type: 'string',
		title: '发货单计划明细行状态',
		placeholder: '请选择',
		widget: 'select',
		props: {
			allowClear: true,
			options: dict?.map?.order_delivery_plan_item_status ?? []
		}
	},
	warehouseCode: {
		type: 'string',
		title: '发货仓库',
		placeholder: '请选择发货仓库',
		widget: 'select',
		props: {
			allowClear: true,
			options: dict?.map?.order_warehouse_info ?? []
		}
	},
	issueTime: {
		type: 'array',
		title: '申请下达时间',
		widget: 'dateRangePlus',
		props: {
			cycle: 3,
			cycleUnit: 'month',
			allowEmpty: [false, false]
		}
	},
	planItemCreatedTime: {
		type: 'array',
		title: '申请发货时间',
		widget: 'dateRangePlus',
		props: {
			cycle: 3,
			cycleUnit: 'month',
			allowEmpty: [false, false]
		}
	},
	customerNameLike: {
		type: 'string', ///
		title: '客户名称',
		placeholder: '请输入客户名称',
		max: 128,
		rules: CN_BOOLEAN,
		props: {
			allowClear: true
		}
	},
	rootOrgId: {
		type: 'string',
		title: '所属公司',
		placeholder: '请选择所属公司',
		widget: 'treeSelect',
		props: {
			allowClear: true,
			showSearch: true,
			fieldNames: {
				value: 'rootOrgId',
				label: 'name',
				children: 'children'
			},
			treeNodeFilterProp: 'name',
			popupMatchSelectWidth: false,
			treeData: rootOrgTree ?? []
		}
	}
}

const pagination = { page: 1, size: 10 }

const getColumns = (navigate: NavigateFunction) => {
	const columns: ColumnsType<Item> = [
		{
			fixed: 'left',
			width: 60,
			title: '序号',
			dataIndex: 'index',
			render: (value, record, index) => {
				return index + 1
			}
		},
		{
			fixed: 'left',
			width: 210,
			title: '发货单号',
			dataIndex: 'orderDeliveryInfoCode',
			render: (value, record) => {
				return (
					<Template open={value} fillers={'--'}>
						<Typography.Link
							copyable
							onClick={() => {
								if (getBtnJurisdiction('/order-management/delivery/look')) {
									navigate('/order-management/delivery/look', {
										state: { id: record?.orderDeliveryInfoId, path: '/order-management/delivery' }
									})
								}
							}}
						>
							{value}
						</Typography.Link>
					</Template>
				)
			}
		},
		{
			width: 170,
			fixed: 'left',
			title: '订单号',
			dataIndex: 'orderInfoCode',
			render: (value, record) => {
				return (
					<Template open={value} fillers={'--'}>
						<Typography.Link
							copyable
							onClick={() => {
								if (getBtnJurisdiction('/order-management/order/detail')) {
									navigate('/order-management/order/detail', {
										state: { businessKey: record?.orderInfoId, status: 2 }
									})
								}
							}}
						>
							{value}
						</Typography.Link>
					</Template>
				)
			}
		},
		{
			title: '发货计划明细行号',
			width: 150,
			dataIndex: 'code',
			render: (value: string) => {
				// const content = value?.map((item, index) => {
				// 	return <div key={index}>{item}</div>
				// })
				return (
					<Template open={!!value} fillers={'--'}>
						{value}
					</Template>
				)
			}
		},
		{
			width: 140,
			title: 'OMS订单行号',
			dataIndex: 'omsOrderItemCode',
			render: (value: string) => {
				// const content = value?.map((item, index) => {
				// 	return <div key={index}>{item}</div>
				// })
				return (
					<Template open={!!value} fillers={'--'}>
						{value}
					</Template>
				)
			}
		},
		{
			width: 120,
			title: '发货计划明细行状态',
			dataIndex: 'deliveryPlanItemStatus',
			render: value => {
				return (
					<span style={{ fontWeight: 'bold', color: orderDeliveryDetailStatusColorMapping[value] }}>
						{dict.order_delivery_plan_item_status?.[value]}
					</span>
				)
			}
		},
		{
			width: 120,
			title: '开单状态',
			dataIndex: 'billingStatusName',
			render: value => {
				return value || '--'
			}
		},
		{
			width: 120,
			title: '下达状态',
			dataIndex: 'issueStatusName',
			render: value => {
				return value || '--'
			}
		},
		{
			width: 180,
			title: '申请下达时间',
			dataIndex: 'issueTime',
			sorter: true,
			render: value => (value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--')
		},
		{
			width: 120,
			title: '提前下达类型',
			dataIndex: 'issueTypeName',
			render: value => {
				return value || '--'
			}
		},
		{
			width: 120,
			title: '配送类型',
			dataIndex: 'deliveryType',
			render: val => {
				return dict?.order_delivery_type?.[val]
			}
		},
		{
			width: 120,
			title: '型号',
			dataIndex: 'commodityModel'
		},
		{
			title: '配送信息',
			width: 150,
			dataIndex: 'consigneeInfo',
			render: (val, record) => {
				return ['3', '6'].includes(record?.deliveryType)
					? `${val.consigneeName}，${val.consigneePhoneNumber}，${val.idCardNumber}，${val.licensePlateNumber}`
					: `【${dict?.order_delivery_method?.[val.deliveryMethod]}】${val.consigneeName}，${
							val.consigneePhoneNumber
					  }，${val.idCardNumber ?? '，'}${val.provinceName}${val.cityName}${val.areaName}${
							val.townName
					  }****`
			}
		},
		{
			width: 150,
			title: '成品码',
			dataIndex: 'commodityCode',
			render: value => (value ? value : '--')
		},
		{
			width: 150,
			title: '批次号',
			dataIndex: 'deliveryBatchNum',
			render: value => (value ? value : '--')
		},
		{
			title: '客户名称',
			dataIndex: 'customerName',
			width: 150
		},
		{
			title: '所属公司',
			width: 140,
			dataIndex: 'rootOrgName',
			render: (value, record) => {
				return value ? value : '--'
			}
		},
		{
			title: '发货仓库',
			width: 140,
			dataIndex: 'warehouseCode',
			render: value => {
				return dict.order_warehouse_info?.[value] ?? '--'
			}
		},
		{
			title: '下单时间',
			dataIndex: 'createdTime',
			width: 140,
			sorter: true,
			render: value => (value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--')
		},
		{
			title: '下单数量',
			width: 100,
			align: 'right',
			dataIndex: 'commodityTotalQty',
			render: (text: number, record: any) => <>{text ? text : 0}</>
		},
		{
			width: 130,
			title: '申请发货数量',
			align: 'right',
			dataIndex: 'applyDeliveryQty',
			render: (text: number, record: any) => <>{text ? text : 0}</>
		},
		{
			width: 130,
			title: '申请发货时间',
			dataIndex: 'planItemCreatedTime',
			sorter: true,
			render: value => (value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--')
		},
		{
			width: 130,
			title: '实际发货数量',
			align: 'right',
			dataIndex: 'shippedQty',
			render: (text: number, record: any) => <>{text ? text : 0}</>
		},
		{
			width: 140,
			title: '实际发货时间',
			dataIndex: 'deliveryTime',
			sorter: true,
			render: (value: any) => <>{value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'}</>
		},
		{
			width: 180,
			title: '销售单号',
			dataIndex: 'saleCode',
			render: text => (text ? text : '/')
		},
		{
			width: 130,
			align: 'right',
			title: 'ERP未发数量',
			dataIndex: 'erpUnshippedQty',
			render: value => {
				return value ? value : '--'
			}
		},
		{
			width: 130,
			align: 'right',
			title: 'ERP下达数量',
			dataIndex: 'erpAdvanceQty',
			render: value => {
				return value ? value : '--'
			}
		},
		{
			align: 'right',
			title: '已申请但未发数量',
			width: 150,
			dataIndex: 'applyNoShippedQty'
		},
		{
			align: 'right',
			title: '已排车数量',
			width: 110,
			dataIndex: 'allocatedQty'
		},
		{
			align: 'right',
			title: '已签收数量',
			width: 110,
			dataIndex: 'signedQty'
		}
	]
	return columns
}

export { dict, properties, pagination, getColumns }
