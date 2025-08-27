import React, { useEffect, useState, useRef, useMemo } from '@shared/deps/react'
import dayjs from '@shared/deps/dayjs'
import {
	Button,
	Image,
	Table,
	Space,
	Popover,
	Modal,
	message,
	Typography,
	Dropdown,
	Descriptions
} from '@shared/deps/antd'
import modules from './components/create.module.scss'
import { useDebounceFn, useLocalStorageState, useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { getDictInfo, getBtnJurisdiction, downloadFileFromStream } from '@/utils'
import type { ColumnsType } from '@shared/deps/antd'
import { useLocation, useNavigate } from 'react-router-dom'
import ResultModal, { IProps } from '@/components/result-modal'
import {
	getAuthorizationCategoryTree,
	commodityShelfPage,
	getCommodityAttributeByCommodityId,
	postSingleStock,
    postMultiStock,
    exportGroundingCommodity
} from '@/api/commodity-management'

import noPicturePng from '@/assets/images/icons/noPicturePng.png'
import OverLine from '@/components/overLine'
import { ObjectMapStructure } from '@/utils/dict.handler'
import InventorySetting from './components/inventory-setting'
import DetailDrawer from './components/detail-drawer'
import ActionModal from './components/action-modal'
import { headerFormdata, menuItems } from './config'
import ConfirmModal from '@/components/confirm-modal'
import { DIMENSION_TO_GROUNDING_KEY } from '@/views/commodity/manage/config'
import Drawer from '@/components/drawer'
import TableRender, { TableRefProps } from '@/components/table-render'
import OperationRecord from './components/operation-record'

interface DataType {
	statusActionList: string[]
	status: string
	mainPicture: string
	title: string
	categoryPathName: string
	brand: string
	model: string
	code: string
	unit: string
	createdByName: string
	updatedByName: string
	updatedTime: string
}
interface State {
	id: number | React.Key[]
	type: number
	open: boolean
	commodityId: number
}
interface StateModal {
	id?: number | React.Key[]
	commodityId?: number
	open: boolean
	state?: number // 1删除/ 2上架 / 3下架
	actionName?: string
}
interface Param {
	brandAllLike: string
	modelAllLike: string
	codeAllLike: string
	status: number[]
	categoryIdList: number[]
	pictureSource: string
	createdByName: string
}
interface optionsType {
	name: string
	value: string
}
interface drawerDataType {
	label: string
	options: optionsType[]
}
let dict = await getDictInfo(
	'commodity_shelf_status,commodity_shelf_title_config,commodity_shelf_picture_source',
	false,
	ObjectMapStructure
)
export default function index() {
	const navigate: any = useNavigate()
	const form = useRef<TableRefProps>(null)
	// 商品管理，应用维度过来数据
	const [dimensionValue, setDimensionValue] = useLocalStorageState<{ groundingId?: number; commodityId?: number }>(
		DIMENSION_TO_GROUNDING_KEY
	)
    const [exportLoading, setExportLoading] = useState<boolean>(false)
	const [multiBtn, setMultiBtn] = useState<string[]>() //批量上架/批量下架
	const [state, setState] = useSetState<State>({
		id: 0,
		commodityId: 0,
		type: 0, // 1查看/ 2编辑 / 3 新增 / 4批量新增
		open: false
	})
	const [inventoryState, setInventoryState] = useState<{
		visible: Boolean
		id?: number | React.Key[]
		commodityId?: number
	}>()
	const [recordState, setRecordState] = useState<{
		visible: Boolean
		id?: number | React.Key[]
		commodityId?: number
	}>()

	const [resultData, setResultData] = useState<Omit<IProps, 'onOk'>>({
		visible: false,
		single: true,
		tableColumns: [
			{
				title: '类目',
				dataIndex: 'category',
				render: (v: any) => v ?? '--'
			},
			{
				title: '商品型号',
				dataIndex: 'model'
			},
			{
				title: '商品编码',
				dataIndex: 'code'
			},
			{
				title: '失败原因',
				dataIndex: 'reason'
			}
		],
		title: '批量操作结果'
	})
	const [stateModal, setStateModal] = useSetState<StateModal>({ open: false })
	const [selectCheck, setSelectCheck] = useState<string[]>([]) // 全-展示

	const statusType: { [key: string]: string } = {
		已下架: '#BCBCBC',
		未上架: '#503FA6',
		已上架: '#45AF2E'
	}
	const [openDrawer, setOpenDrawer] = useState(false)
	const [drawerData, setDrawerData] = useState<any>({})

	useEffect(() => {
		// 打开上下架编辑
		if (dimensionValue?.groundingId && dimensionValue?.commodityId) {
			getAttributeByCommodityId(dimensionValue.commodityId)
			setState({
				open: true,
				id: dimensionValue.groundingId,
				commodityId: dimensionValue.commodityId,
				type: 2
			})
			// 防止刷新重新打开
			setDimensionValue({})
		}
	}, [dimensionValue])

	const getAttributeByCommodityId = useMemoizedFn((commodityId: number) => {
		getCommodityAttributeByCommodityId(commodityId).then(({ data }) => {
			setSelectCheck(data)
		})
	})

	const actionOnClick = async (val: string, record: { id: number; commodityId: number }) => {
		getAttributeByCommodityId(record.commodityId)

		if (['查看', '编辑'].includes(val)) {
			setState({
				type: val == '查看' ? 1 : 2,
				open: true,
				id: record.id,
				commodityId: record.commodityId
			})
		} else {
			//上下架删除
			setStateModal({
				open: true,
				id: record.id,
				actionName: val,
				commodityId: record.commodityId
			})
		}
	}
	const ActionListType: { [key: string]: string } = {
		查看: 'look',
		编辑: 'edit',
		上架: 'change-status',
		下架: 'change-status',
		删除: 'delete'
	}
	// table
	const columnsList: ColumnsType<DataType> = [
		{
			title: '序号',
			dataIndex: 'id',
			fixed: true,
			render: (text: string, record: object, index: number) => <span style={{ color: '#333' }}>{index + 1}</span>
		},
		{
			title: '操作',
			width: 250,
			fixed: true,
			render: (record: {
				statusActionList: string[]
				id: number
				pictureSource: number
				commodityId: number
				mainPicture: string
				title: string
			}) => (
				<Space>
					{record.statusActionList?.map((i, index) => {
						if (getBtnJurisdiction(`/commodity-management/grounding-commodity/${ActionListType[i]}`)) {
							if (i === '上架' && record.pictureSource == 2 && (!record.mainPicture || !record.title)) {
								return (
									<a key={i} style={{ color: '#BCBCBC' }}>
										{i}
									</a>
								)
							} else {
								return (
									<a
										key={i}
										style={i === '删除' ? { color: '#f03c3c' } : {}}
										onClick={() => {
											actionOnClick(i, record)
										}}
									>
										{i}
									</a>
								)
							}
						}
					})}
					{getBtnJurisdiction(`/commodity-management/grounding-commodity/set-stock`) && (
						<Typography.Link
							onClick={() =>
								setInventoryState({
									visible: true,
									id: record.id,
									commodityId: record.commodityId
								})
							}
						>
							设置库存
						</Typography.Link>
					)}
					{getBtnJurisdiction(`/commodity-management/grounding-commodity/operation-records`) && (
						<Typography.Link
							onClick={() =>
								setRecordState({
									visible: true,
									id: record.id,
									commodityId: record.commodityId
								})
							}
						>
							操作记录
						</Typography.Link>
					)}
				</Space>
			)
		},
		{
			width: 80,
			title: '状态',
			dataIndex: 'status',
			render: (value: number) => (
				<span style={{ color: statusType[dict.commodity_shelf_status[value]], fontWeight: 'bold' }}>
					{dict.commodity_shelf_status[value]}
				</span>
			)
		},
		{
			width: 120,
			title: '图片来源',
			dataIndex: 'pictureSource',
			render: (value: number) => dict.commodity_shelf_picture_source[value] ?? '--'
		},
		{
			width: 100,
			title: '缩略图',
			dataIndex: 'mainPicture',
			align: 'center',
			render: (value: string) => (
				<Image
					style={{ objectFit: 'contain' }}
					width={55}
					height={55}
					preview={value ? true : false}
					fallback={noPicturePng}
					src={value ? value : noPicturePng}
				/>
			)
		},
		{
			width: 220,
			title: '商品标题',
			dataIndex: 'title',
			render: (value: string) => <OverLine overLine={1}>{value}</OverLine>
		},
		{
			width: 280,
			title: '类目',
			dataIndex: 'categoryPathName'
		},
		{
			width: 130,
			title: '品牌',
			dataIndex: 'brand'
		},
		{
			width: 200,
			title: '型号',
			dataIndex: 'model'
		},
		{
			width: 120,
			title: '商品编码',
			dataIndex: 'code'
		},
		{
			width: 80,
			title: '单位',
			dataIndex: 'unit'
		},
		{
			width: 120,
			title: '创建人',
			dataIndex: 'createdByName',
			render: (value: string) => <OverLine overLine={1}>{value}</OverLine>
		},
		{
			width: 120,
			title: '更新人',
			dataIndex: 'updatedByName',
			render: (value: string) => <OverLine overLine={1}>{value}</OverLine>
		},
		{
			width: 180,
			title: '更新时间',
			dataIndex: 'updatedTime',
			render: (_: any, record: DataType) => dayjs(record.updatedTime).format('YYYY-MM-DD HH:mm:ss'),
			sorter: (a, b) => {
				const aTime = +new Date(a.updatedTime)
				const bTime = +new Date(b.updatedTime)
				return aTime - bTime
			}
		}
	]

	// 新增
	const onApply = () => {
		navigate(`/admin/commodity-management/grounding-commodity/create`)
		setState({ type: 3 })
	}
	// 获取类目
	const getCategoryTrees = async () => {
		const res = await getAuthorizationCategoryTree()
		let tempData = res.data
		const convertData = (data: Array<any>) => {
			data.forEach(item => {
				if (item.children) {
					convertData(item.children)
				}
				item.key = `${item.name}~+${item.id}`
			})
		}
		convertData(tempData)
		setCateOptions(tempData)
	}
	const [cateOptions, setCateOptions] = useState([])
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])

	const onSelectChange = (newSelectedRowKeys: React.Key[], selectedRows: DataType[]) => {
		setSelectedRowKeys(newSelectedRowKeys)

		const btnType: string[] = Array.from(
			new Set(selectedRows.map(i => (i.statusActionList.includes('上架') ? '上架' : '下架')))
		)
		setMultiBtn(btnType.length == 1 ? btnType : [])
	}

	// 操作成功统一处理
	const successFunc = (action: string, showResult: any) => {
		setInventoryState({ visible: false })
		setStateModal({ open: false })
		if (showResult) {
			setResultData({
				...resultData,
				visible: true,
				...showResult
			})
		} else {
			message.success(`${action}成功`)
			form.current?.tableInit()
		}
	}

	//设置库存提交
	const submitStock = (data: any) => {
		if (!data.shelfIdList) {
			//单个设置库存
			postSingleStock(data).then((res: any) => {
				if (res.code == '00000') {
					successFunc('设置库存', null)
				} else {
				}
			})
		} else {
			//批量设置库存
			postMultiStock(data).then((res: any) => {
				if (res.code == '00000') {
					setInventoryState({ visible: false })
					setResultData({
						...resultData,
						visible: true,
						successCount: res.data.successNum,
						failureCount: res.data.failNum,
						failList: res.data.failVOList
					})
				}
			})
		}
	}

	const onRequest = (values: Partial<Param>) => {
		return new Promise<{ records: Partial<DataType>[]; total: number }>((resolve, reject) => {
			const { categoryIdList, ...rest } = values
			const params = {
				...rest,
				categoryIdList: categoryIdList?.map((i: any) => {
					const lastItem = i[i.length - 1].split('~+')
					return lastItem[1]
				})
			}
			commodityShelfPage(params)
				.then(({ data }) => {
					resolve(data)
				})
				.catch(reject)
		})
	}
    const items =  [
		{
			label: '已选择',
			key: 'item-1',
			onClick: () =>
				selectedRowKeys.length == 0 ? message.error('请选择需导出数据') : !exportLoading && onExport( 1)
		}, // 菜单项务必填写 key
        {
            label: '全部', key: 'item-2', onClick: () => {
                !exportLoading && onExport( 2)
            }
            }
    ]
    const { run: onExport } = useDebounceFn(
		(type) => {
            try {
                setExportLoading(true )
                const { getParams } = form.current ?? {}
                const { categoryIdList, page, size, ...rest } = getParams?.() || {}
                const params = {
                    ...rest,
                    categoryIdList: categoryIdList?.map((i: any) => {
                        const lastItem = i[i.length - 1].split('~+')
                        return lastItem[1]
                    })
			    }
				const param = {
					exportType: type,
					...(type == 1
						? {
                            shelfIdList: selectedRowKeys
						  }
						: params
						)
                }
                exportGroundingCommodity(param)
					.then(res => {
						downloadFileFromStream(
							res.data,
							`上下架管理-导出-${type == 1 ? '已选择' : '全部'}-${dayjs().format(
								'YYYY-MM-DD-HHmm'
							)}.xlsx`
						)
					})
					.finally(() => {
						setTimeout(() => {
                            setExportLoading(false )
                        }, 1000)
					})
            } catch (err) {
                console.log(err)
				message.error(`导出发生错误、请联系管理员`)
			}
		},
		{
			trailing: true,
			wait: 800
		}
	)
	useEffect(() => {
		getCategoryTrees()
	}, [])

	const actions = useMemo(() => {
		return [
			{
				type: 'primary',
				src: `${location.pathname.replaceAll('/admin', '')}/create`,
				text: '新增',
				onClick: () => onApply()
            },
			...(selectedRowKeys.length > 0
				? [
						{
							type: 'html',
							src: `${location.pathname.replaceAll('/admin', '')}/edit`,
							children: (
								<Dropdown
									menu={{
										items: menuItems,
										style: { textAlign: 'center' },
										onClick: ({ key }) => {
											setState({ type: Number(key), open: true, id: selectedRowKeys })
										}
									}}
									arrow
									placement="bottom"
								>
									<Button type="primary">批量编辑</Button>
								</Dropdown>
							)
						},
						{
							type: 'primary',
							src: `${location.pathname.replaceAll('/admin', '')}/set-stock`,
							text: '批量设置库存',
							onClick: () => {
								setInventoryState({
									visible: true,
									id: selectedRowKeys
								})
							}
						},
						...(multiBtn
							? multiBtn.map(i => ({
									type: 'primary',
									src: `${location.pathname.replaceAll('/admin', '')}/${ActionListType[i]}`,
									text: '批量' + i,
									onClick: () => {
										setStateModal({
											actionName: '批量' + i,
											open: true,
											id: selectedRowKeys
										})
									}
							  }))
							: [])
				  ]
                : []),
            {
                type: 'html',
                src: `${location.pathname.replaceAll('/admin', '')}/export`,
                children: (
                    <Dropdown menu={{items: items }}>
                        <Button type="primary" loading={exportLoading}>
                            导出
                        </Button>
                    </Dropdown>
                )
            }
		]
	}, [selectedRowKeys, multiBtn, exportLoading])
	return (
		<>
			<TableRender
				ref={form}
				query={{ properties: headerFormdata(dict, cateOptions) }}
				actions={actions}
				columns={columnsList}
				rowSelection={{
                    columnWidth: 40,
                    selectedRowKeys,
					type: 'checkbox',
					onChange: (selectedRowKeys: React.Key[], selectedRows: DataType[]) => {
						onSelectChange(selectedRowKeys, selectedRows)
					}
				}}
				scroll={{ x: 2500 }}
				onRequest={onRequest}
                onQueryChange={() => {
					setSelectedRowKeys([])
				}}
			/>

			{state.open && (
				<DetailDrawer
					{...state}
					selectCheck={selectCheck}
					setDrawerData={setDrawerData}
					setOpenDrawer={setOpenDrawer}
					onSubmit={(res: any) => {
						setOpenDrawer(false)
						setState({
							open: false
						})
						setResultData({
							...resultData,
							visible: true,
							successCount: res.successNum,
							failureCount: res.failNum,
							failList: res.failVOList
						})
					}}
					onDrawerClose={() => {
						setOpenDrawer(false)
						setState({
							open: false
						})
					}}
				/>
			)}
			{stateModal.open && (
				<ActionModal
					{...stateModal}
					onSuccess={(str: string, obj: object) => successFunc(str, obj)}
					onClose={() => setStateModal({ open: false })}
				/>
			)}
			{resultData.visible && (
				<ResultModal
					{...resultData}
					onOk={() => {
						form.current?.tableInit()
						setResultData({ ...resultData, visible: false })
					}}
				/>
			)}
			{inventoryState?.visible && (
				<InventorySetting
					open={inventoryState.visible}
					id={inventoryState.id}
					commId={inventoryState.commodityId}
					onOk={(res: object) => {
						submitStock(res)
						form.current?.tableInit()
					}}
					close={() => {
						setInventoryState({ visible: false })
					}}
				/>
			)}
			{recordState?.visible && (
				<OperationRecord
					open={recordState.visible}
					id={recordState.id}
					commId={recordState.commodityId}
					close={() => {
						setRecordState({ visible: false })
					}}
				/>
			)}
			<Drawer
				title={<span style={{ fontWeight: 'bold' }}>详细信息</span>}
				open={openDrawer}
				okButtonProps={{ show: false }}
				onClose={() => setOpenDrawer(false)}
				style={{ marginRight: '750px' }}
				zIndex={1001}
				// mask={false}
				width={450}
			>
				<div className={modules.drawer}>
					<span className={modules.title}>
						<span className={modules.label}>{drawerData.code ?? ''}</span>
						{/* <span className={modules.span}></span> */}
					</span>
					<Descriptions>
						{drawerData.displayName && (
							<Descriptions.Item
								label={'展示名称'}
								styles={{
									label: { width: '160px', color: '#9d9d9d', justifyContent: 'end' }
								}}
								span={3}
							>
								<OverLine overLine={1}>{drawerData.displayName ?? ''}</OverLine>
							</Descriptions.Item>
						)}
						{drawerData.propertyList?.length > 0 ? (
							drawerData.propertyList?.map((i: optionsType) => {
								return (
									<Descriptions.Item
										label={i.name}
										styles={{
											label: {
												width: '160px',
												color: '#9d9d9d',
												justifyContent: 'end',
												wordBreak: 'break-all'
											}
										}}
										span={3}
									>
										<OverLine overLine={1}>{i.value}</OverLine>
									</Descriptions.Item>
								)
							})
						) : (
							<Descriptions.Item span={3}>
								<span style={{ width: '100%', textAlign: 'center', color: '#9d9d9d' }}>
									暂未配置属性信息
								</span>
							</Descriptions.Item>
						)}
					</Descriptions>
				</div>
			</Drawer>
		</>
	)
}
