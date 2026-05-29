import HeaderForm from '@/components/header-form'
import { useEffect, useMemo, useState } from '@shared/deps/react'
import { storageKey } from '@/const'
import { useResetState, useMount, useUnmount, useLocalStorageState } from '@shared/deps/ahooks'
import { useBoolean } from '@/hooks'
import { Table, Modal, Button, Space, Badge } from '@shared/deps/antd'
import type { ColumnsType } from '@shared/deps/antd'
import { middleFormList } from '../config'
import { getDictInfo, showStringByLength } from '@/utils/common'
import dayjs from '@shared/deps/dayjs'
import { getMiddlePlatformCategoryTree, getMiddlePlatformCommodityPage } from '@/api/commodity'
import module from './choose-table.module.scss'

type IProps = {
	visible: boolean
	options: any
	onOk: (e: React.Key[]) => void
	onCancel: () => void
}
interface Param {
	size: number
	page: number
	categoryIdList?: number[][]
	time?: string[]
	model?: string
	processedTimeFrom?: number
	processedTimeTo?: number
}
interface Item {
	brand: string
	category: string
	code: string
	id: number
	dataType?: number
	model: string
	status: number
	statusActionList: string[]
	unit: string
	updatedName?: string
	updatedTime?: number
	authorizationStatus?: number
}

const ChooseTable: React.FC<IProps> = props => {
    const [pageSize, setPageSize] = useLocalStorageState<number | undefined>(storageKey('CustomePageSize'))
	const [state, setState, resetState] = useResetState<Param>({
		size: pageSize || 10,
		page: 1,
		categoryIdList: undefined,
		processedTimeFrom: undefined,
		processedTimeTo: undefined,
		time: undefined,
		model: undefined
	})
	const [showLoading, loading] = useBoolean()
	const [list, setList] = useState({
		total: 0,
		data: []
	})
	const [treeData, setTreeData] = useState([])
	const getPage = async () => {
		loading.on()
        let params = {
			...state,
			categoryIdList: state.categoryIdList?.map((i: number[]) => i?.[i.length - 1] ?? null)
		}
		if (params.time) {
			params.processedTimeFrom = new Date(dayjs(params.time[0]).format('YYYY-MM-DD') + ' 00:00:00').getTime()
			params.processedTimeTo = new Date(dayjs(params.time[1]).format('YYYY-MM-DD') + ' 23:59:59').getTime()
			delete params.time
		}
		const res = await getMiddlePlatformCommodityPage(params)

		setList({
			data: res.data.records,
			total: res.data.total
		})
		setSelectedRowKeys([])
		setSelectData([])
		loading.off()
	}
	const [selectData, setSelectData] = useState<[]>([])
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
	const { visible, onOk, onCancel } = props

	const middlePlatformColumns: ColumnsType<Item> = [
		{
			title: '序号',
			dataIndex: 'id',
			width: '5%',
			align: 'center',
			render: (text: string, record: any, index: number) => {
				return index + 1
			}
		},

		{
			title: '类目',
			dataIndex: 'categoryNamePath',
			width: 300
		},
		{
			title: '品牌',
			dataIndex: 'brand',
			width: 100,
			render: (text: string, record: any) => showStringByLength(text, 12)
		},
		{
			title: '型号',
			dataIndex: 'model',
			width: 120
		},
		{
			title: '商品编码',
			dataIndex: 'code',
			width: 120,
			render: (text: string, record: any) => showStringByLength(text, 12)
		},
		{
			title: '单位',
			width: 70,
			dataIndex: 'unit'
		},
		{
			title: '数据状态',
			dataIndex: 'dataType',
			width: 100,
			render: (text: string, record: any) => (
				<div style={{ paddingLeft: 12 }}>
					<Badge dot offset={[-35, 12]} color={({ 1: 'purple', 2: 'gold', 3: 'gray' } as any)[text]}>
						{props.options['commodity_data_type']?.find((i: any) => i.value == text)?.label}
					</Badge>
				</div>
			)
		},
		{
			title: '处理状态',
			dataIndex: 'handleStatus',
			width: 120,
			render: (text: string, record: any) => {
				const str = props.options['commodity_handle_status']?.find((i: any) => i.value == text)?.label
				return <b style={{ color: str && str.indexOf('已') > -1 ? '#45AF2E' : '#F1761C' }}> {str}</b>
			}
		},
		{
			title: '更新时间',
			width: 200,
			render: (_: any, record: any) => (
				<>{record.processedTime ? dayjs(record.processedTime).format('YYYY-MM-DD HH:mm:ss') : '-'}</>
			),
			sorter: (a: any, b: any) => {
				let aTime = new Date(a.processedTime).getTime()
				let bTime = new Date(b.processedTime).getTime()
				return aTime - bTime
			}
		}
    ]

	useEffect(() => {
		if (visible) {
			getPage()
			setList({
				data: [],
				total: 0
			})
		}
		return () => {
			setSelectData([])
		}
	}, [state, visible])

	useMount(() => {
        // getPage()
		getMiddlePlatformCategoryTree().then((res: any) => {
            let tempData = res.data
			setTreeData(tempData)
		})
	})
    const onReset = () => {
        resetState()
		setSelectData([])
		setSelectedRowKeys([])
    }
	useUnmount(() => {
		onReset()
	})

	const onClose = () => {
		onReset()
		onCancel()
	}
	const handleOk = () => {
		onOk(selectData.map((i: any) => i.id))
	}

	return (
		<Modal
			width={1200}
			open={visible}
			closable
			title="选择中台产品"
			className={module['choose-table']}
			footer={[
				<div>
					已选择 <span style={{ color: '#503fa6' }}>{selectData.length} </span>项
				</div>,
				<Space>
					<Button ghost type="primary" onClick={() => onClose()}>
						取消
					</Button>
					<Button type="primary" disabled={selectedRowKeys.length == 0} onClick={() => handleOk()}>
						确定
					</Button>
				</Space>
			]}
			onOk={handleOk}
			onCancel={onClose}
			style={{ height: '80%' }}
		>
			{treeData.length > 0 && (
				<HeaderForm
					schema={middleFormList(treeData, props.options)}
					submit={(e: any) => setState((prev: Param) => ({ ...prev, ...e, page: 1, size: pageSize }))}
					reset={() => onReset()}
				/>
			)}
			<Table
				loading={showLoading}
				rowSelection={{
					selectedRowKeys,
					onChange: (selectedRowKeys: React.Key[], selectedRows: any) => {
						setSelectedRowKeys(selectedRowKeys)
						setSelectData(selectedRows)
					}
				}}
				scroll={{ x: 1250 }}
				columns={middlePlatformColumns}
				rowKey="id"
				dataSource={list.data}
				pagination={{
					total: list.total,
					showSizeChanger: true,
					showQuickJumper: true,
					current: state.page,
					pageSize: pageSize,
					pageSizeOptions: [10, 20, 30, 50, 100],
					showTotal: total => `共 ${total} 条`,
					onChange: (page: any, pageSize: any) => {
						setPageSize(pageSize)
						setState((prev: any) => ({ ...prev, page: page, size: pageSize }))
					}
				}}
			/>
		</Modal>
	)
}

export default ChooseTable
