import Icon from '@ant-design/icons'
import type { CustomIconComponentProps } from '@ant-design/icons/lib/components/Icon'
import { ColumnsType } from '@shared/deps/antd'
import { FailCommodity } from './interface'
import { Popover } from '@shared/deps/antd'
import { TABS_KEY } from './components/commodity-tabs/interface'

const NAME_KEY_ENUM = {
	'1': 'STANDARD',
	'2': 'NON_STANDARD',
    '3': 'SECOND'
} as const

// 标准商品
const STANDARD_LIST_NAME = `${NAME_KEY_ENUM[TABS_KEY.STANDARD]}_LIST` as const
// 非标商品
const STANDARD_SELECTED_ROW_KEYS_NAME = `${NAME_KEY_ENUM[TABS_KEY.STANDARD]}_SELECTED_ROW_KEYS` as const
// 标准商品选中行
const NON_STANDARD_LIST_NAME = `${NAME_KEY_ENUM[TABS_KEY.NON_STANDARD]}_LIST` as const
// 非标商品选中行
const NON_STANDARD_SELECTED_ROW_KEYS_NAME = `${NAME_KEY_ENUM[TABS_KEY.NON_STANDARD]}_SELECTED_ROW_KEYS` as const

// 二类商品
const SECOND_LIST_NAME = `${NAME_KEY_ENUM[TABS_KEY.SECOND]}_LIST` as const
// 二类商品选中
const SECOND_SELECTED_ROW_KEYS_NAME = `${NAME_KEY_ENUM[TABS_KEY.SECOND]}_SELECTED_ROW_KEYS` as const

const svgPrice = () => (
	<svg width="1em" height="1em" viewBox="0 0 16 16" fill="none">
		<g clipPath="url(#clip0_2594_163578)">
			<path
				d="M8.00016 14.6673C11.6821 14.6673 14.6668 11.6826 14.6668 8.00065C14.6668 4.31875 11.6821 1.33398 8.00016 1.33398C4.31826 1.33398 1.3335 4.31875 1.3335 8.00065C1.3335 11.6826 4.31826 14.6673 8.00016 14.6673Z"
				stroke="white"
				strokeLinejoin="round"
			/>
			<path d="M6 7.33398H10" stroke="white" strokeLinecap="round" strokeLinejoin="round" />
			<path d="M6 9.33398H10" stroke="white" strokeLinecap="round" strokeLinejoin="round" />
			<path d="M8.00293 7.33398V11.334" stroke="white" strokeLinecap="round" strokeLinejoin="round" />
			<path d="M10 5L8 7L6 5" stroke="white" strokeLinecap="round" strokeLinejoin="round" />
		</g>
		<defs>
			<clipPath id="clip0_2594_163578">
				<rect width="16" height="16" fill="white" />
			</clipPath>
		</defs>
	</svg>
)

const PriceIcon = (props: Partial<CustomIconComponentProps>) => {
	return <Icon component={svgPrice} {...props} />
}

const failCommondityColumns: ColumnsType<Partial<FailCommodity>> = [
	{
		align: 'center',
		width: 80,
		title: '序号',
		render: (text, record, index) => {
			return index + 1
		}
	},
	{
		title: '商品标题',
		dataIndex: 'title',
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
		title: '型号',
		dataIndex: 'model',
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
		title: '商品编码',
		dataIndex: 'code'
	},
	{
		title: '规格',
		dataIndex: 'displayName',
		render: value => {
			return value ?? '--'
		}
	},
	{
		title: '原因',
		dataIndex: 'reason',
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
	}
]

export {
	NAME_KEY_ENUM,
	STANDARD_LIST_NAME,
	STANDARD_SELECTED_ROW_KEYS_NAME,
	NON_STANDARD_LIST_NAME,
	NON_STANDARD_SELECTED_ROW_KEYS_NAME,
	PriceIcon,
	failCommondityColumns,
    SECOND_LIST_NAME,
    SECOND_SELECTED_ROW_KEYS_NAME
}
