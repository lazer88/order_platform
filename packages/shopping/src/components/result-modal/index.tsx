import { Button, Modal, Table, Tabs } from '@shared/deps/antd'
import { useState } from '@shared/deps/react'
import { ExclamationCircleTwoTone } from '@ant-design/icons'
import module from './index.module.scss'
export interface IProps {
	single?: boolean
	tabsConf?: any
	title?: string
	description?: string
	visible: boolean
	warnMsg?: string
	contentTitle?: string
	failureCount?: number
	failList?: any[]
	tableColumns: any[]
	onOk: () => void
	footer?: JSX.Element[]
	width?: number
}
const ResultModal: React.FC<IProps> = props => {
	const { title, visible, warnMsg, failureCount, description, failList, tableColumns, onOk, tabsConf, contentTitle, width = 1060 } =
		props
	const [activePane, setActivePane] = useState<string>()
	return (
		<Modal
			title={title}
			open={visible}
			footer={
				props.footer
					? props.footer
					: [
						<Button type="primary" onClick={onOk}>
							确定
						</Button>
					]
			}
			className={module['result-modal']}
			closable
			onCancel={onOk}
			width={width || 500}
		>
			{contentTitle ? (
				<div style={{ marginBottom: 12, paddingLeft: 22, fontSize: 14, color: '#000', fontWeight: 600 }}>
					{contentTitle}
				</div>
			) : (
				''
			)}
			{description ? <b style={{ marginBottom: 12, paddingLeft: 16 }}>{description}</b> : ''}
			{warnMsg ? (
				<div
					style={{
						color: '#F03C3C',
						marginBottom: 8
					}}
				>
					<ExclamationCircleTwoTone style={{ marginRight: 4 }} twoToneColor="#FF5F67" />
					{warnMsg}
				</div>
			) : (
				''
			)}
			{props.single ? (
				<>
					<Table columns={tableColumns} dataSource={failList} pagination={false} />
				</>
			) : (
				<>
					<Tabs activeKey={activePane} onChange={(key: string) => setActivePane(key)}>
						{tabsConf?.map((item: any) => {
							return (
								<Tabs.TabPane tab={item.label} key={item.key}>
									<Table columns={tableColumns} dataSource={item.list} pagination={false} />
								</Tabs.TabPane>
							)
						})}
					</Tabs>
				</>
			)}
		</Modal>
	)
}

export default ResultModal
