import { getCommodityPriceRegionPriceCoeff } from '@/api/finance/price-list'
import { StoreState } from '@/store'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Table, Typography } from '@shared/deps/antd'
import { useEffect, useState } from '@shared/deps/react'
import { useSelector } from 'react-redux'
import ViewPriceDetail from './components/view-price-detail'

interface IProps {
	id: number
}

interface ICoefficientTableData {
	priceId: number
	coefficient: number
	regionCodeList: number[]
}

const Index: React.FC<IProps> = (props: IProps) => {
	const { id } = props
	const [tableData, setTableData] = useSetState({ loading: false, data: [] })
	const { administrativeCode } = useSelector((store: StoreState) => store.counter)
	const PROVINCE_DATA =
		administrativeCode?.options.map(i => {
			return { value: i.value, label: i.label }
		}) ?? []

	const [viewPriceModal, setViewPriceModal] = useSetState({ priceId: 0, open: false, coefficient: 0 })
	const columns = [
		{
			title: '序号',
			width: 80,
			render: (value: string, record: ICoefficientTableData, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			width: 100,
			render: (value: string, record: ICoefficientTableData) => (
				<Typography.Link
					onClick={() =>
						setViewPriceModal({ open: true, priceId: record?.priceId, coefficient: record?.coefficient })
					}
				>
					查看价格
				</Typography.Link>
			)
		},
		{
			title: '地区',
			dataIndex: 'regionCodeList',
			render: (value: number[]) => (
				<>
					{value
						.map(i => {
							return PROVINCE_DATA.find(j => j.value === i)?.label
						})
						.join('，')}
				</>
			)
		},
		{
			title: '价格系数',
			dataIndex: 'coefficient',
			width: 100,
			render: (value: string) => {
				const num = Number(value)
				return isNaN(num) ? '-' : num.toFixed(2)
			}
		}
	]

	useEffect(() => {
		getData()
	}, [])

	const getData = useMemoizedFn(() => {
		setTableData({ loading: true })
		getCommodityPriceRegionPriceCoeff({ priceId: id })
			.then(({ data }) => {
				setTableData({ data })
			})
			.finally(() => {
				setTableData({ loading: false })
			})
	})
	return (
		<>
			<Table columns={columns} dataSource={tableData.data} pagination={false} loading={tableData.loading}></Table>
			<ViewPriceDetail {...viewPriceModal} onClose={() => setViewPriceModal({ open: false })} />
		</>
	)
}

export default Index
