import { Button, Drawer, Table } from '@shared/deps/antd'
import { FC, useEffect, useMemo, useState } from '@shared/deps/react'
import { CloseOutlined } from '@ant-design/icons'
import { useMemoizedFn, useResetState, useSetState, useUpdateEffect } from '@shared/deps/ahooks'
import HeaderForm from '@/components/header-form'
import { columns, getSearchSchema } from './config'
import { IViewCustomerData, IViewSearchState } from '../../interface'
import { getAuthorizationCategoryTree, getListCommodityPriceConfigVersions } from '@/api/finance/price-list'
import { IResponseData } from '@/interface/api'
interface IProps {
	open: boolean
	onClose: () => void
	priceId?: number
	adjustDetailId?: number //  调整单明细id
	channelOutletsId?: number //  渠道网点id
	channelOutletsName: string
	hasVersion: boolean //  是否存在版本号筛选
	applicationScopeId?: number //  应用范围id
	getConfigData: (params: any) => Promise<IResponseData<any>>
}

const CustomerViewPrice: FC<IProps> = (props: IProps) => {
	const {
		open,
		onClose,
		priceId,
		channelOutletsName,
		hasVersion,
		applicationScopeId,
		getConfigData,
		adjustDetailId,
		channelOutletsId
	} = props
	const [versionOptions, setVersionOptions] = useState<{ label: string; value: string }[]>([])
	const [stateData, setStateData, resetStateData] = useResetState<IViewSearchState>({
		size: 10,
		page: 1,
		version: versionOptions?.length > 0 && hasVersion ? versionOptions[0].value : undefined
	})
	const [tableData, setTableData] = useSetState<{
		data: IViewCustomerData[]
		loading: boolean
		total: number
	}>({ data: [], loading: false, total: 0 })
	const closeDrawer = useMemoizedFn(() => {
		onClose()
		reset()
		setVersionOptions([])
	})

	const [cateOptions, setCateOptions] = useState([])

	const submit = useMemoizedFn((e: IViewSearchState) => {
		setStateData(prev => ({
			...prev,
			...e,
			page: 1,
			size: 10
		}))
	})

	const reset = useMemoizedFn(() => {
		resetStateData()
	})

	useEffect(() => {
		if (open) {
			if (hasVersion === true) {
				//  页面：查看详情-客户范围
				getVersionOptions()
			} else {
				getData()
			}
			getCateData()
		}
	}, [open, hasVersion])

	//  获取版本号下拉数据
	const getVersionOptions = useMemoizedFn(() => {
		getListCommodityPriceConfigVersions({ priceId, applicationScopeId }).then(({ data }) => {
			const handleData = data.map((i: string, index: number) => {
				if (index === 0) {
					return { label: `${i}(最新)`, value: i }
				} else {
					return { label: i, value: i }
				}
			})
			setVersionOptions(handleData)
			setStateData({ ...stateData, version: handleData?.length > 0 ? handleData[0].value : void 0 })
		})
	})

	useUpdateEffect(() => {
		getData()
	}, [stateData])

	const getCateData = async () => {
		const res = await getAuthorizationCategoryTree()
		setCateOptions(res.data)
	}

	const getData = useMemoizedFn(() => {
		if (open) {
			setTableData({ loading: true })
			const ids = stateData.categoryIdList?.map((item: number[]) => {
				return item[item.length - 1]
			})
			const params = {
				...stateData,
				...(priceId ? { priceId, applicationScopeId } : {}), //  客户范围，提交审批页要传priceId和applicationScopeId
				...(adjustDetailId ? { id: adjustDetailId, channelOutletsId } : {}), //  查看详情-调整记录，调整单审批页要传adjustDetailId和channelOutletsId
				categoryIdList: ids
			}
			getConfigData(params)
				.then(({ data }) => {
					const { records, total } = data
					setTableData({ data: records, total })
				})
				.finally(() => {
					setTableData({ loading: false })
				})
		}
	})

	const searchSchema = useMemo(() => {
		return getSearchSchema(cateOptions, versionOptions, hasVersion)
	}, [hasVersion, versionOptions, cateOptions])

	const sizeChangeHandle = useMemoizedFn((page: number, size: number) => {
		setStateData((state: IViewSearchState) => ({
			...state,
			page,
			size
		}))
	})

	const pageChangeHandler = useMemoizedFn((page: number, pageSize: number) => {
		setStateData((state: IViewSearchState) => ({
			...state,
			page
		}))
	})

	return (
		<Drawer
			title={
				<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
					<span>查看价格</span>
					<CloseOutlined style={{ cursor: 'pointer' }} onClick={closeDrawer} />
				</div>
			}
			open={open}
			width={1200}
			onClose={closeDrawer}
			closeIcon={false}
			footer={
				<div style={{ display: 'flex', justifyContent: 'end' }}>
					<Button type="primary" ghost onClick={closeDrawer}>
						关闭
					</Button>
				</div>
			}
		>
			<div style={{ marginLeft: '34px', marginBottom: '16px' }}>
				<span>客户名称：</span>
				<span
					style={{
						marginRight: '8px',
						backgroundColor: '#edebf6',
						paddingLeft: '6px',
						paddingRight: '6px',
						paddingTop: '2px',
						paddingBottom: '2px',
						borderRadius: '1px',
						marginBottom: '10px'
					}}
				>
					{channelOutletsName}
				</span>
			</div>
			<div style={{ marginBottom: '16px' }}>
				<HeaderForm
					key={JSON.stringify(searchSchema)}
					schema={searchSchema}
					submit={(e: IViewSearchState) => submit(e)}
					reset={reset}
					colon={false}
					initialValues={{
						version: versionOptions?.length > 0 && hasVersion ? versionOptions[0].value : undefined
					}}
				/>
			</div>
			<Table
				dataSource={tableData.data}
				loading={tableData.loading}
				columns={columns}
				scroll={{ y: 400 }}
				pagination={{
					showQuickJumper: true,
					showSizeChanger: true,
					pageSize: stateData.size,
					current: stateData.page,
					total: tableData.total,
					showTotal: () => `共 ${tableData.total} 条记录`,
					pageSizeOptions: [10, 20, 30, 50, 100],
					onShowSizeChange: sizeChangeHandle,
					onChange: pageChangeHandler
				}}
			></Table>
		</Drawer>
	)
}

export default CustomerViewPrice
