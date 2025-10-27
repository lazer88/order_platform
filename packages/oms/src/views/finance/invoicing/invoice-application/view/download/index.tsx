import React from '@shared/deps/react'
import { DownloadOutlined } from '@ant-design/icons'
import { Space, Typography } from '@shared/deps/antd'
import { useBoolean } from '@shared/deps/ahooks'
import Template from '@/components/template'
import Modal from './modal'

interface FCP {
	id: number
}

const Index: React.FC<Partial<FCP>> = props => {
	const [open, { toggle }] = useBoolean()

	return (
		<Template type="btn" src="/finance/invoicing/invoice-application/download">
			<Typography.Link onClick={toggle}>
				<Space>
					<DownloadOutlined />
					发票下载
				</Space>
			</Typography.Link>
			<Modal id={props.id} open={open} onCancel={toggle} />
		</Template>
	)
}

const propsAreEqual = (prevProps: Partial<FCP>, nextProps: Partial<FCP>) => {
	return prevProps.id === nextProps.id
}

export default React.memo(Index, propsAreEqual)
