import useLocation from '@/hooks/use-location'
import React from 'react'
import Title from '@/components/title'
import { Popover, Space, Typography } from 'antd'
import Template from '@/components/template'
import { WidgetProps } from '@shared/deps/form-render'
import { DownOutlined, EyeInvisibleOutlined, EyeOutlined } from '@ant-design/icons'
import Content from './content'
import { useMemoizedFn } from 'ahooks'
import { getInvoiceInfoHander } from '../../util'
import { getInvoiceInfoById } from '@/api/finance/invoicing'
import { eventBus } from '@/utils/common'

import { Location } from '../../../../interface'

const Index: React.FC<WidgetProps> = props => {
	const { state: History } = useLocation() as Location
	const { invoiceFilling = {} } = History ?? {}
	const { globalProps = {} } = props.addons ?? {}
	const { sensitive, setGlobalState } = globalProps

	const onSelect = useMemoizedFn((id: number) => {
		setGlobalState({ loading: true })
		getInvoiceInfoById(id)
			.then(({ data }) => {
				const invoiceInfo = getInvoiceInfoHander(data)
				const formData = {
					...invoiceFilling.formData,
					...invoiceInfo
				}
				props.addons.setValues(formData)
				eventBus.$emit('update-sub-menu', {
					...History,
					invoiceFilling: { ...invoiceFilling, invoiceId: id, formData }
				})
			})
			.finally(() => {
				setGlobalState({ loading: false })
			})
	})

	return (
		<Space style={props.style}>
			<Title message="开票信息" />
			<Typography.Text
				type="secondary"
				style={{ cursor: 'pointer' }}
				onClick={() => setGlobalState({ sensitive: !sensitive })}
			>
				<Template open={sensitive} fillers={<EyeOutlined />}>
					<EyeInvisibleOutlined />
				</Template>
			</Typography.Text>
			<Popover content={<Content onSelect={onSelect} />} placement="topLeft">
				<Typography.Link>
					<Space size={'small'}>
						选择发票
						<DownOutlined />
					</Space>
				</Typography.Link>
			</Popover>
		</Space>
	)
}

export default Index
