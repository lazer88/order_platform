import React, { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { useAntdTable, useMemoizedFn, useMount, useResetState, useSetState } from '@shared/deps/ahooks'
import { useBoolean } from '@/hooks'
import {
	Table,
	Select,
	Space,
	Typography,
	Form,
	InputNumber,
	Descriptions,
	message,
	Checkbox,
	Button,
	Dropdown,
	Input
} from '@shared/deps/antd'

import { batchEditProduce, getCommodityDetail, getCommodityPage, updateCommodity } from '@/api/commodity/produce'
import { getCategoryTree } from '@/api/commodity'
import { getBtnJurisdiction, getDictInfo, showStringByLength } from '@/utils'
import AuthWrapper from '@/components/auth-wrapper'
import CompDrawer from '@/components/drawer'
import CompConfirmModal from '@/components/confirm-modal'
import dayjs from '@shared/deps/dayjs'
import { formInputList, detailConf } from './config'
import { MenuInfo } from 'rc-menu/lib/interface'
import BatchEditModal, { PRODUCE_MODAL_NUMBER, PRODUCE_MODAL_NUMBER_MAP } from './components/batch-edit-modal'
import ResultModal, { IProps } from '@/components/result-modal'
import { useSelector } from 'react-redux'
import { CounterState } from '@/store'
import TableRender, { TableRefProps } from '@/components/table-render'
import Template from '@/components/template'
import Link from 'antd/lib/typography/Link'
interface Param {
	brandAllLike?: string
	codeAllLike?: string
	status?: number
	time?: string
	categoryIdList?: {}[]
	actions?:number
	updatedTimeTo?: string
	updatedTimeFrom?: string
	page: number
	size: number
	isOnlyUnmaintained?: boolean
}

interface Item {
	actionList?: string[]
	category?: number
	categoryPathName: string
	code: string
	brand: string
	commodityId: React.Key
	deliveryPeriod?: number
	model: string
	prodBaseList: string[]
	updatedBy?: number
	updatedByName: ''
	updatedTime?: number
}

interface EditableCellProps extends React.HTMLAttributes<HTMLElement> {
	editing: boolean
	dataIndex: string
	title: any
	align?: 'left' | 'center' | 'right' | 'justify' | 'char' | undefined
	inputtype: 'number' | 'text'
	record: Item
	index: number
	children: React.ReactNode
}

const options = await getDictInfo('commodity_status,commodity_production_info_prod_base_value', false, void 0, true)

export default () => {
	const [form] = Form.useForm()
	const formTable = useRef<TableRefProps>(null)
	const [modalData, setModalData] = useState<any | null>(null)
	const [cateOptions, setCateOptions] = useState<null | any[]>(null)
	const [detailState, setDetailState] = useState<any | null>(null)
	const [editingKey, setEditingKey] = useState<React.Key | null>(null)

	const [tableSelectedRowKeys, setTableSelectedRowKeys] = useState<React.Key[]>([])
	const [tableSelectedRows, setTableSelectedRows] = useState<Item[]>([])

	const [batchEditProps, setBatchEditProps] = useSetState({
		open: false,
		type: PRODUCE_MODAL_NUMBER.DELIVERY_PROD
	})

	const [resultData, setResultData] = useState<Omit<IProps, 'visible' | 'onOk'>>({
		tableColumns: [],
		single: true
	})
	const [showResult, setShowResult] = useState(false)
	const { user } = useSelector((store: { counter: CounterState }) => store.counter)

	const edit = (record: Partial<Item> & { commodityId: React.Key }) => {
		form.setFieldsValue({ ...record, prodBaseList: record.prodBaseList || undefined })
		setEditingKey(record.commodityId)
	}
	const isEditing = (record: Item) => record.commodityId === editingKey
	const cancel = () => {
		setEditingKey(null)
	}

	const EditableCell: React.FC<EditableCellProps> = ({
		editing,
		dataIndex,
		title,
		inputtype,
		record,
		index,
		children,
		...restProps
	}) => {
		const inputNode =
			dataIndex === 'deliveryPeriod' ? (
				<InputNumber min={1} max={9999} precision={0} />
			) : (
				<Select mode="multiple" options={options['commodity_production_info_prod_base_value']}></Select>
			)
		return (
			<td {...restProps}>
				{editing ? (
					<Form.Item
						name={dataIndex}
						style={{ margin: 0 }}
						rules={[
							{
								required: true,
								message: `请${dataIndex == 'deliveryPeriod' ? '输入' : '选择'}${title}!`
							}
						]}
					>
						{inputNode}
					</Form.Item>
				) : (
					children
				)}
			</td>
		)
	}

	const save = async (key: React.Key) => {
		try {
			const row = await form.validateFields()
			const data = {
				commodityId: key,
				productionBaseList: row.prodBaseList,
				...row
			}
			updateCommodity(data)
				.then((res: any) => {
					if (res.code == '00000') {
						setEditingKey(null)
						message.success('保存成功')
						formTable.current?.tableInit()
					}
				})
				.catch(err => {
					if (err.popupType == 2) {
						setModalData({
							title: '编辑保存失败',
							onCancel: () => setModalData(null),
							description: '编辑商品信息',
							content: err.msg,
							warningMsg: '保存失败，请检查！',
							footer: [
								{
									key: 'submit',
									type: 'primary',
									onClick: () => setModalData(null),
									btnText: '确定'
								}
							]
						})
					}
				})
		} catch (errInfo) {
			console.log('Validate Failed:', errInfo)
		}
	}

	const columns = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 80,
			fixed: true,
			render: (_: any, record: Item, index: number) => <div style={{ textAlign: 'center' }}>{index + 1}</div>
		},
		{
			title: '操作',
			dataIndex: 'id',
			width: 130,
			fixed: true,
			render: (_: any, record: Item) => {
				const editable = isEditing(record)
				return !editable ? (
					<Space>
						<AuthWrapper permissionId="/commodity/produce/view">
							<Typography.Link disabled={!!editingKey} onClick={() => showDrawer(record.commodityId)}>
								查看
							</Typography.Link>
						</AuthWrapper>
						<AuthWrapper permissionId="/commodity/produce/edit">
							<Typography.Link disabled={!!editingKey} onClick={() => edit(record)}>
								编辑
							</Typography.Link>
						</AuthWrapper>
					</Space>
				) : (
					<Space>
						<Typography.Link onClick={() => cancel()}>取消</Typography.Link>
						<Typography.Link onClick={() => save(record.commodityId)}>保存</Typography.Link>
					</Space>
				)
			}
		},

		{
			title: '类目',
			width: 280,
			dataIndex: 'categoryPathName'
		},
		{
			title: '型号',
			width: 200,
			dataIndex: 'model'
		},
		{
			title: '供货期（天）',
			editable: true,
			width: 230,
			dataIndex: 'deliveryPeriod',
			inputtype: 'number',
			sorter: (a: any, b: any) => {
				return a.deliveryPeriod - b.deliveryPeriod
			},
			render: (text: string) => text || '-'
		},
		{
			title: '生产基地',
			editable: true,
			width: 300,
			dataIndex: 'prodBaseList',
			render: (text: string, record: any) => {
				return showStringByLength(
					record.prodBaseList
						?.map(
							(i: string[]) =>
								options['commodity_production_info_prod_base_value'].find((o: any) => o.value == i)
									?.label
						)
						.join('，'),
					12
				)
			}
		},
		{
			title: '商品编码',
			width: 230,
			dataIndex: 'code',
			render: (v?: string) => v || '--'
		},
		{
			title: '品牌',
			dataIndex: 'brand',
			width: 100
		},
		{
			title: '更新人',
			dataIndex: 'updatedByName',
			render: (text: string, record: any) => showStringByLength(text, 5)
		},
		{
			title: '更新时间',
			width: 180,
			render: (_: any, record: Item) => (
				<>{record.updatedTime ? dayjs(record.updatedTime).format('YYYY-MM-DD HH:mm:ss') : '-'}</>
			),
			sorter: (a: any, b: any) => {
				let aTime = new Date(a.updatedTime).getTime()
				let bTime = new Date(b.updatedTime).getTime()
				return aTime - bTime
			}
		}
	]

	const showDrawer = (id: React.Key) => {
		getCommodityDetail(id).then(res => {
			setDetailState(res.data)
		})
	}
	const mergedColumns = columns.map(col => {
		if (!col.editable) {
			return col
		}
		return {
			...col,
			onCell: (record: Item) => ({
				record,
				inputtype: col.dataIndex === 'deliveryPeriod' ? 'number' : 'text',
				dataIndex: col.dataIndex,
				title: col.title,
				editing: isEditing(record)
			})
		}
	})

	useMount(() => {
		getCateData()
	})
	const getCateData = async () => {
		getCategoryTree().then(res => {
			let tempData = res.data
			const convertData = (data: Array<any>) => {
				data.forEach(item => {
					if (item.children) {
						convertData(item.children)
					}
					item.key = item.id
				})
			}
			convertData(tempData)
			setCateOptions(tempData)
		})
	}

	const rowSelection = {
		selectedRowKeys: tableSelectedRowKeys,
		type: 'checkbox' as 'checkbox',
		onChange: (selectedRowKeys: React.Key[], selectedRows: Item[]) => {
			setTableSelectedRowKeys(selectedRowKeys)
			setTableSelectedRows(selectedRows)
		}
	}
	const onRequest = (values: Partial<Param>) => {
		return new Promise<{ records: Partial<Item>[]; total: number }>((resolve, reject) => {
			const { time: updatedTime, categoryIdList, ...rest } = values
			const [timeStart, timeEnd] = updatedTime ?? []
			const params = {
				...rest,
				updatedTimeFrom: timeStart ? dayjs(timeStart).format('YYYY-MM-DD') + ' 00:00:00' : null,
				updatedTimeTo: timeEnd ? dayjs(timeEnd).format('YYYY-MM-DD') + ' 23:59:59' : null,
				categoryIdList: categoryIdList?.map((i: any) => {
					return i[i.length - 1]
				})
			}

			getCommodityPage(params)
				.then(({ data }) => {
					resolve(data)
				})
				.catch(reject)
		})
	}

	const handleClickDropMenu = useMemoizedFn((props: MenuInfo) => {
		const { key } = props
		setBatchEditProps({
			open: true,
			type: key as PRODUCE_MODAL_NUMBER
		})
	})

	const hasRoleToBatchEdit = useMemo(() => {
		return user.customerType === 1 && getBtnJurisdiction('/commodity/produce/edit')
	}, [user])

	const renderBatchBtn = useMemo(() => {
		const menuItems = Object.values(PRODUCE_MODAL_NUMBER_MAP)
		// 格力账号才能批量编辑
		if (tableSelectedRows.length && user.customerType === 1) {
			return [
				{
					type: 'html',
					src: `${location.pathname.replaceAll('/admin', '')}/edit`,
					children: (
						<Dropdown
							arrow
							placement="bottomLeft"
							menu={{ items: menuItems, onClick: handleClickDropMenu }}
						>
							<Button type="primary">批量编辑</Button>
						</Dropdown>
					)
				}
			]
		}
		return []
	}, [tableSelectedRows, user])

	const actions = useMemo(() => {
		return [...renderBatchBtn]
	}, [tableSelectedRows])

	const dependencies = useMemo(() => {
		return (
			<>
				<Template open={!!tableSelectedRowKeys?.length && hasRoleToBatchEdit}>
					已选择 <Link>{tableSelectedRowKeys?.length} </Link>项
				</Template>
				<Form.Item name={'isOnlyUnmaintained'} valuePropName="checked">
					<Checkbox
						style={{
							marginRight: 8
						}}
					>
						仅显示未维护
					</Checkbox>
				</Form.Item>
			</>
		)
	}, [tableSelectedRowKeys])

	const handleClickBatchEdit = useMemoizedFn(async values => {
		const editList = tableSelectedRowKeys.map(i => {
			return {
				commodityId: i,
				...values
			}
		})
		const params = {
			editProductionInfoList: editList,
			operationType: batchEditProps.type
		}
		const res = await batchEditProduce(params)
		const { failNum, successNum, failCommodityList } = res.data
		if (!failNum) {
			message.success('批量编辑成功')
		} else {
			setResultData({
				tableColumns: [
					{
						title: '类目',
						dataIndex: 'categoryNamePath',
						render: (v: string) => v || '--'
					},
					{
						title: '商品型号',
						dataIndex: 'model',
						render: (v: string) => v || '--'
					},
					{
						title: '商品编码',
						dataIndex: 'code',
						render: (v: string) => v || '--'
					},
					{
						title: '失败原因',
						dataIndex: 'failReason',
						render: (v: string) => v || '--'
					}
				],
				title: '批量操作结果',
				single: true,
				successCount: successNum,
				failureCount: failNum,
				failList: failCommodityList
			})
			setShowResult(true)
		}
		formTable.current?.tableInit()
		setTableSelectedRowKeys([])
		setTableSelectedRows([])
		setBatchEditProps({
			open: false
		})
	})

	return (
		<div>
			<Form form={form} component={false}>
				<TableRender
					ref={formTable}
					query={{ properties: formInputList(cateOptions, options) }}
					actions={actions}
					rowKey="commodityId"
					columns={mergedColumns}
					dependencies={dependencies}
					components={{
						body: {
							cell: EditableCell
						}
					}}
					rowSelection={hasRoleToBatchEdit ? rowSelection : undefined}
					scroll={{ x: 2000 }}
					onRequest={onRequest}
				/>
			</Form>
			{detailState && (
				<CompDrawer
					open={!!detailState}
					title="生产信息详情"
					closeButtonProps={{
						value: '关闭'
                    }}
                    okButtonProps={{
                        show: false
                    }}
					onClose={() => setDetailState(null)}
				>
					<Descriptions column={1} colon>
						{detailConf.map((o, index) => (
							<Descriptions.Item
								key={index}
								styles={{
                                    label: {
                                        color: '#9D9D9D',
                                        justifyContent: 'right',
                                        width: 120
                                    }
								}}
								label={o.label}
							>
								{detailState[o.key] || '/'}
							</Descriptions.Item>
						))}
					</Descriptions>
				</CompDrawer>
			)}
			<CompConfirmModal visible={!!modalData} {...modalData} />
			<BatchEditModal
				num={tableSelectedRowKeys?.length}
				{...batchEditProps}
				dict={options}
				onClose={() =>
					setBatchEditProps({
						open: false
					})
				}
				onClick={handleClickBatchEdit}
			/>
			<ResultModal visible={showResult} {...resultData} onOk={() => setShowResult(false)} />
		</div>
	)
}
