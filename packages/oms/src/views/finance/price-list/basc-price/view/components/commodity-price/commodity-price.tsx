import useLocation from '@/hooks/use-location'
import { useEffect, useRef, useState } from '@shared/deps/react'
import { Form, Table } from '@shared/deps/antd'
import { useMemoizedFn, useSetState, useUpdateEffect } from '@shared/deps/ahooks'
import HeaderForm from '@/components/header-form'
import { getListCommodityPriceRelationVersions, getRelationList } from '@/api/finance/price-list'

import { IBasicCommodityItem } from '../../../interface'
import { PRICE_TYPE_ENUM } from '../../../../config'
import { toPrice } from '@/utils/common'

interface Props {
	numConfig?: number
	cateOptions: any
	businessClassification: number
	type: number
}

type state = {
	categoryIdList?: number[][]
	model?: string
	code?: string
	version?: string
	size: number
	page: number
}

const defaultPage = { size: 10, page: 1 }

const CommodityPrice = (props: Props) => {
	const { cateOptions, businessClassification, type } = props
	const [form] = Form.useForm()
	const formRef = useRef<any>(null)
	const [pagination, setPagination] = useState(defaultPage)
	const [tableData, setTableData] = useSetState<{ data: IBasicCommodityItem[]; total: number; loading: boolean }>({
		data: [],
		total: 0,
		loading: false
	})
	const { state } = useLocation()
	const [versionOptions, setVersionOptions] = useState<{ label: string; value: string }[]>([])

	const selectSchema = {
		categoryIdList: {
			title: '商品类目',
			type: 'array',
			widget: 'cascader',
			cellSpan: 2,
			placeholder: '请选择商品类目',
			props: {
				multiple: true,
				fieldNames: {
					label: 'name',
					value: 'id',
					children: 'children'
				},
				options: [],
				style: { width: '100%' },
				showCheckedStrategy: 'SHOW_CHILD',
				maxTagCount: 'responsive',
				displayRender: (label: string[]) => label.join('/'),
				showArrow: true,
				showSearch: true
			}
		},
		model: {
			title: '型号',
			type: 'string',
			placeholder: '请输入型号'
		},
		code: {
			title: '商品编码',
			type: 'string',
			placeholder: '请输入商品编码'
		},
		version: {
			title: '版本',
			type: 'number',
			widget: 'select',
			props: {
				options: versionOptions
			}
		}
	}

	const tabColumns: any = [
		{
			title: '序号',
			render: (text: string, record: IBasicCommodityItem, index: number) => <>{index + 1}</>
		},
		{
			title: '商品类目',
			dataIndex: 'category'
		},
		{
			title: '型号',
			dataIndex: 'model'
		},
		{
			title: '商品编码',
			dataIndex: 'code'
		},
		...(type == 1
			? [
				{
					title: '单位',
					dataIndex: 'unit',
					render: (value: string) => <>{value ? value : '--'}</>
				},
				{
					title: '生产用编码',
					dataIndex: 'productionCode',
					render: (text: string) => (text === null ? '--' : text)
				},
				{
					title: '商品单价（元）',
					align: 'right',
					dataIndex: 'price'
				},
				...(businessClassification === 2
					? [
						{
							title: '采购单价（元）',
							align: 'right',
							dataIndex: 'purchasePrice'
						}
					]
					: []),
				{
					title: '定价编码',
					dataIndex: 'pricingCode',
					render: (text: string) => (text ? text : '--')
				},
			]
			: [
				{
					title: '生产用编码',
					dataIndex: 'productionCode',
					render: (text: string) => (text === null ? '--' : text)
				},
				{
					title: '返利单价(元)',
					dataIndex: 'rebateUnitPrice',
					render: (text: number) => <>{text ? toPrice(text) : '--'}</>
				},
				{
					title: '返利数量',
					dataIndex: 'rebateNum',
					render: (value: string) => {
						return props?.numConfig === 1 ? '不限制' : value
					}
				}
			])
	]

	useEffect(() => {
		if (state?.id) getVersionOptions()
	}, [state?.id])

	//  获取版本号下拉数据
	const getVersionOptions = useMemoizedFn(() => {
		getListCommodityPriceRelationVersions({ priceId: state.id }).then(({ data }) => {
			const handleData = data.map((i: string, index: number) => {
				if (index === 0) {
					return { label: `${i}(最新)`, value: i }
				} else {
					return { label: i, value: i }
				}
			})
			setVersionOptions(handleData)
			const formData = formRef.current?.current?.getValues()
			getData({ ...formData, ...defaultPage, version: handleData?.length > 0 ? handleData[0].value : void 0 })
		})
	})

	const getData = (values?: state) => {
		if (state?.id) {
			const { categoryIdList } = values ?? {}
			const ids: number[] =
				categoryIdList?.map((item: number[]) => {
					return item[item.length - 1]
				}) || []
			const params = {
				...values,
				categoryIdList: ids,
				priceId: state?.id,
				type
			}
			setTableData({ loading: true })
			getRelationList(params)
				.then((res: any) => {
					if (res.code == '00000') {
						setTableData({ data: res.data.records, total: res.data.total })
					}
				})
				.finally(() => {
					setTableData({ loading: false })
				})
		}
	}

	const reset = useMemoizedFn(() => {
		formRef.current?.current?.resetFields()
		formRef.current?.current?.setValues({ version: versionOptions[0]?.value })
		setPagination(defaultPage)
		getData({ ...defaultPage, version: versionOptions?.length > 0 ? versionOptions[0].value : void 0 })
	})

	const submit = useMemoizedFn((e: state) => {
		setPagination(defaultPage)
		getData({ ...e, ...defaultPage })
	})

	const onPaginationChange = useMemoizedFn((page: number, size: number) => {
		const formData = formRef.current?.current?.getValues()
		setPagination({ size, page })
		getData({ ...formData, size, page })
	})

	useEffect(() => {
		if (cateOptions && cateOptions.length > 0) {
			formRef.current.current?.setSchemaByPath('categoryIdList', {
				props: {
					options: cateOptions
				}
			})
		}
	}, [cateOptions])

	useEffect(() => {
		if (versionOptions && versionOptions.length > 0) {
			formRef.current.current?.setSchemaByPath('version', {
				props: {
					options: versionOptions
				}
			})
			formRef.current?.current?.setValues({ version: versionOptions[0].value })
		}
	}, [versionOptions])

	return (
		<>
			<HeaderForm
				ref={formRef}
				schema={selectSchema}
				submit={(e: state) => submit(e)}
				reset={reset}
				hasDivider={false}
				colon={false}
			/>
			<Form form={form}>
				<Table
					columns={tabColumns}
					dataSource={tableData.data}
					rowKey="relationId"
					loading={tableData.loading}
					pagination={{
						showQuickJumper: true,
						showSizeChanger: true,
						pageSize: pagination.size,
						current: pagination.page,
						total: tableData.total,
						showTotal: () => `共 ${tableData.total} 条记录`,
						pageSizeOptions: [10, 20, 30, 50, 100],
						onChange: onPaginationChange
					}}
				></Table>
			</Form>
		</>
	)
}

export default CommodityPrice
