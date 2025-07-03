import { useEffect, useState } from '@shared/deps/react'
import HeaderInfo from './header-info'
import TitleBar from '@/components/title-bar'
import { Col, Descriptions, Row, Table } from '@shared/deps/antd'
import dayjs from '@shared/deps/dayjs'
import modules from './adjust-approval.module.scss'
import { getPriceAdjustApprovalDetail } from '@/api/finance/price-list'
import { dict } from '../config'
import { showStringByLength, toPrice } from '@/utils/common'

interface Props {
	adjustId: number
	priceType: number
}

interface ITableItem {
	type: number
	model: string
	content: string | null
	code: string
	beforeValue: string
	afterValue: string
}

const AdjustApproval = (props: Props) => {
	const { adjustId, priceType } = props
	const [headInfo, setHeadInfo] = useState()
	const [adjustData, setAdjustData] = useState<{
		createdTime: number
		createdByName: string
		detailVOList: any
	}>({ createdTime: 0, createdByName: '', detailVOList: [] })

	const adjustColumns = [
		{ title: '序号', render: (text: string, record: ITableItem, index: number) => <>{index + 1}</> },
		{
			title: '调整类型',
			dataIndex: 'type',
			render: (text: string) => <>{dict.commodity_price_adjust_detail_type[text]}</>
		},
		{ title: '调整内容', dataIndex: 'content', render: (text: string) => <>{showStringByLength(text, 12)}</> },
		{
			title: '调整前',
			dataIndex: 'beforeValue',
			render: (text: string, record: ITableItem) => {
				//  政策价的调整点位要手动拼符号
				const prefix = (priceType === 2 && record.type === 5 && '-') || ''
				const content = record.type === 5 ? toPrice(Number(text)) : text
				const suffix = (record.type === 1 && '元') || (record.type === 5 && '%') || ''
				return <span>{`${prefix}${content}${suffix}`}</span>
			}
		},
		{
			title: '调整后',
			dataIndex: 'afterValue',
			render: (text: string, record: ITableItem) => {
				const prefix = (priceType === 2 && record.type === 5 && '-') || ''
				const content = record.type === 5 ? toPrice(Number(text)) : text
				const suffix = (record.type === 1 && '元') || (record.type === 5 && '%') || ''
				return <span>{`${prefix}${content}${suffix}`}</span>
			}
		}
	]

	useEffect(() => {
		if (adjustId) getAdjustData()
	}, [adjustId])

	//  获取调整单数据
	const getAdjustData = () => {
		if (adjustId) {
			getPriceAdjustApprovalDetail(adjustId).then(({ data }) => {
				console.log(data)
				setHeadInfo(data)
				setAdjustData(data.priceAdjustVO)
			})
		}
	}

	return (
		<>
			<div style={{ marginBottom: 16 }}>
				<HeaderInfo headInfo={headInfo} priceType={priceType} />
			</div>
			<TitleBar label="调整申请" />
			<div style={{ marginBottom: 64 }}>
				<div className={modules.record}>
					<Descriptions column={6} style={{ marginLeft: '18px' }}>
						<Descriptions.Item label="创建人">{adjustData.createdByName}</Descriptions.Item>
						<Descriptions.Item label="创建时间">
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
									<span>
										调整前时间:
										{
											adjustData.detailVOList.find((i: { type: number }) => i.type === 3)
												.beforeValue
										}
									</span>
								</Col>
								<Col span={4}>
									<span>
										调整后时间:
										{adjustData.detailVOList.find((i: { type: number }) => i.type === 3).afterValue}
									</span>
								</Col>
							</Row>
						)}
						<Table
							columns={adjustColumns}
							dataSource={adjustData.detailVOList.filter((i: { type: number }) => i.type !== 3)}
							pagination={false}
						></Table>
					</div>
				</div>
			</div>
		</>
	)
}

export default AdjustApproval
