import { Button, Modal, Table, Tabs } from '@shared/deps/antd'
import { useState } from '@shared/deps/react'
import module from './index.module.scss'
import { ExclamationCircleTwoTone } from '@ant-design/icons'
export interface IProps {
	single?: boolean
	tabsConf?: any
	title?: string
	visible: boolean
	successCount?: number
	failureCount?: number
	failList?: any[]
	tableColumns: any[]
	onOk: () => void
	description?: string
	contentTitle?: string
	warnMsg?: string
	width?: number
}
const ResultModal: React.FC<IProps> = props => {
	const {
		title,
		visible,
		width = 1060,
		successCount,
		failureCount,
		failList,
		tableColumns,
		onOk,
		tabsConf,
		description,
		contentTitle,
        warnMsg,
        single = true
	} = props
	const [activePane, setActivePane] = useState<string>()
	return (
		<Modal
			title={title}
			open={visible}
			footer={[
				<Button type="primary" onClick={onOk}>
					确定
				</Button>
			]}
			className={module['result-modal']}
			closable
			onCancel={onOk}
			width={width}
		>
			{contentTitle ? (
				<div style={{ marginBottom: 12, paddingLeft: 22, fontSize: 14, color: '#000', fontWeight: 600 }}>
					{contentTitle}
				</div>
			) : (
				''
			)}
			{description ? <div style={{marginBottom: 12}}>
                <b style={{ paddingLeft: 22 }}>{description}</b>
            </div> : ''}
			{warnMsg ? (
				<div
					style={{
						color: '#F03C3C',
						marginBottom: 8,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8
					}}
				>
					<ExclamationCircleTwoTone twoToneColor="#FF5F67" />
					{warnMsg}
				</div>
			) : (
				''
			)}

			{single ? (
				<>
					{successCount !== undefined && (
						<div>
							成功<span style={{ color: '#45AF2E' }}> {successCount} </span>条
						</div>
					)}
					{failureCount !== undefined && (
						<div style={{ margin: '12px 0' }}>
							失败<span style={{ color: '#FF5F67' }}> {failureCount} </span>条
						</div>
					)}
					{failList && failList.length > 0 ? (
						<Table columns={tableColumns} dataSource={failList} pagination={false} />
					) : (
						''
					)}
				</>
			) : (
				<>
                        <Tabs activeKey={activePane} onChange={(key: string) => setActivePane(key)} items={tabsConf.map((item: any) => ({
                            label: item.label,
                            key: item.key,
                            children: <Table columns={tableColumns} dataSource={item.list} pagination={false} />
                        }))
                    }>
					</Tabs>
				</>
			)}
		</Modal>
	)
}

export default ResultModal
