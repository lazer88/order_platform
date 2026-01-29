import TitleBar from '@/components/title-bar'
import { Col, Descriptions, Row, Table } from '@shared/deps/antd'
import dayjs from '@shared/deps/dayjs'
import modules from './../adjust-approval.module.scss'
import { showStringByLength, toPrice } from '@/utils/common'
import { dict } from '../../config'

interface IProps {
	priceType: number
	adjustData: { createdTime: number; createdByName: string; detailVOList: any }
}

interface ITableItem {
	type: number
	model: string
	content: string | null
	code: string
	beforeValue: string
	afterValue: string
}

const Index: React.FC<IProps> = (props: IProps) => {
	const { priceType, adjustData } = props

	const adjustColumns = [
		{ title: '序号', width: '80px', render: (text: string, record: ITableItem, index: number) => <>{index + 1}</> },
		{
			title: '调整类型',
			dataIndex: 'type',
			width: '120px',
			render: (text: string) => <>{dict.commodity_price_adjust_detail_type[text]}</>
		},
		{
			title: '调整内容',
			dataIndex: 'content',
			render: (text: string, record: ITableItem) => (
				<>{[6, 7].includes(record.type) ? showStringByLength(text, 20) : text}</>
			)
		},
		{
			title: '调整前',
			dataIndex: 'beforeValue',
			width: '150px',
			render: (text: string, record: ITableItem) => {
				//  政策价的调整点位要手动拼符号
				const prefix = (priceType === 2 && record.type === 5 && '-') || ''
				const content = record.type === 5 ? Number(text)?.toFixed(2) : text
				const suffix = (record.type === 1 && '元') || (record.type === 5 && '%') || ''
				return <span>{`${prefix}${content}${suffix}`}</span>
			}
		},
		{
			title: '调整后',
			dataIndex: 'afterValue',
			width: '150px',
			render: (text: string, record: ITableItem) => {
				const prefix = (priceType === 2 && record.type === 5 && '-') || ''
				const content = record.type === 5 ? Number(text)?.toFixed(2) : text
				const suffix = (record.type === 1 && '元') || (record.type === 5 && '%') || ''
				return <span>{`${prefix}${content}${suffix}`}</span>
			}
		}
	]

	return (
		<>
			<TitleBar label="调整申请" />
			<div style={{ marginBottom: 64 }}>
				<div className={modules.record}>
					<Descriptions column={6} style={{ marginLeft: '18px' }}>
						<Descriptions.Item label="创建人" styles={{ label: { color: '#9d9d9d', fontWeight: 600 } }}>
							{adjustData.createdByName}
						</Descriptions.Item>
						<Descriptions.Item label="创建时间" styles={{ label: { color: '#9d9d9d', fontWeight: 600 } }}>
							{dayjs(adjustData.createdTime).format('YYYY-MM-DD HH:mm:ss')}
						</Descriptions.Item>
					</Descriptions>
					<div style={{ padding: '17px' }} className={modules['record-single']}>
						{adjustData.detailVOList.some((i: { type: number }) => i.type === 3) && (
							<Row style={{ marginBottom: '8px' }}>
								<Col span={4}>
									<span>结束时间调整</span>
								</Col>
								<Col span={4}>
									<span style={{ color: '#9d9d9d', marginRight: '8px' }}>调整前时间:</span>
									<span>
										{
											adjustData.detailVOList.find((i: { type: number }) => i.type === 3)
												.beforeValue
										}
									</span>
								</Col>
								<Col span={4}>
									<span style={{ color: '#9d9d9d', marginRight: '8px' }}>调整后时间:</span>
									<span>
										{adjustData.detailVOList.find((i: { type: number }) => i.type === 3).afterValue}
									</span>
								</Col>
							</Row>
						)}
						<Table
							columns={adjustColumns}
							dataSource={adjustData.detailVOList.filter((i: { type: number }) => i.type !== 3)}
							pagination={false}
							scroll={{ y: 400 }}
						></Table>
					</div>
				</div>
			</div>
		</>
	)
}

export default Index
