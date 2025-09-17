import { ColumnsType } from '@shared/deps/antd'
import { Columns, ColumnsProps } from './interface'
import { toPrice } from '@/utils/common'
import { Popover, Typography } from '@shared/deps/antd'
import Template from '@/components/template'
import { useMemo } from '@shared/deps/react'

const columns: (config: ColumnsProps) => ColumnsType<Partial<Columns>> = config => {
	const { type, Operate, Commodity, NumUpdate, PriceRender } = config
	return [
		{
			width: 60,
			title: '序号',
			render: (value, record, index) => {
				return index + 1
			}
		},
		{
			title: '操作',
			render: (value, record, index) => {
				return <Operate elementStatus={type} index={index} {...record} />
			}
		},
		{
			width: 430,
			title: '商品',
			render: (value, record, index) => {
				return <Commodity elementStatus={type} index={index} {...record} />
			}
		},
		{
			title: '单位',
			dataIndex: 'unit'
		},
		{
			title: '库存',
			dataIndex: 'stockDisplay'
		},
		{
			title: '供货期',
			dataIndex: 'deliveryPeriod',
			render: value => {
				return <>{value ?? '--'}天</>
			}
		},
		{
			align: 'right',
			width: 136,
			title: '价格(元)',
			dataIndex: 'price',
			render: (value, record, index) => {
				return <PriceRender elementStatus={type} index={index} {...record} />
			}
		},
		{
			align: 'center',
			title: '数量',
			dataIndex: 'num',
			render: (value, record, index) => {
				return <NumUpdate elementStatus={type} index={index} {...record} />
			}
		},
		{
			align: 'right',
			title: '小计金额(元)',
			render: (value, record) => {
				const { isPriceVisible = false, price = 0, num = 0 } = record
				const n = Number(price) * num
				const content = isPriceVisible
					? price !== null && isPriceVisible
						? `¥ ${toPrice(isNaN(n) ? 0 : n)}`
						: '--'
					: '¥ --.--'
				return (
					<Typography.Text strong style={{ color: '#f1761c' }}>
						{content}
					</Typography.Text>
				)
			}
		}
	]
}

const PriceName: React.FC<{ name?: string }> = props => {
	const popverShow = useMemo(() => {
		const { name = '' } = props
		const [, code = ''] = name.match(/\(([^)]+)\)/) ?? []
		return code.length > 5
	}, [props.name])

	const priceNameContent = useMemo(() => {
		const { name = '' } = props
		return name.replace(/\(([^)]+)\)/g, function (match, p1) {
			// 保留前n个字符，其余用省略号替换
			return `(${p1.length > 5 ? p1.substring(0, 3) + '...' : p1})`
		})
	}, [props.name])

	return (
		<Template open={popverShow} fillers={props.name}>
			<Popover content={props.name} placement="right">
				{priceNameContent}
			</Popover>
		</Template>
	)
}

export { columns, PriceName }
