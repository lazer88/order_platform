import React from '@shared/deps/react'
import { Descriptions, Space, Table, Tag, Typography } from '@shared/deps/antd'
import { toPrice } from '@/utils/common'
import { FCP } from './interface'
import { columns, dict, refundAdjustmentStatusColorMap, transactionBillStatusColorMap } from './config'
import TableConfig from '@/components/table-config'
import style from './style.module.scss'
import dayjs from '@shared/deps/dayjs'
import { cx } from '@shared/deps'

const Index: React.FC<Partial<FCP>> = props => {
	const { refundAdjustment, transactionBill } = props.value ?? {}
	const refundAdjustmentDataType = dict.order_refund_supplement_type?.[refundAdjustment?.type ?? '']?.slice(0, 1)
	return (
		<div>
			<div className={style.refund_adjustment}>
				<div className={style.refund_adjustment_title}>
					<Typography.Text strong>退补单</Typography.Text>
					{/* 退补单（TB202308-001） */}
				</div>
				<div className={style.refund_adjustment_content}>
					<Descriptions column={4} labelStyle={{ color: '#9d9d9d' }}>
						<Descriptions.Item label={`${refundAdjustmentDataType}差金额`}>
							<Space>
								<Typography.Text type="warning" strong>
									¥ {toPrice(refundAdjustment?.amount)} 元
								</Typography.Text>
								<div className={style.refund_adjustment_type_box}>
									<span
										className={cx(
											style.refund_adjustment_type,
											style[`refund_adjustment_type_${refundAdjustment?.type ?? ''}`]
										)}
									>
										{refundAdjustmentDataType}
									</span>
								</div>
							</Space>
						</Descriptions.Item>
						<Descriptions.Item label="创建时间">
							<Typography.Text>
								{dayjs(refundAdjustment?.createdTime).format('YYYY-MM-DD HH:mm:ss')}
							</Typography.Text>
						</Descriptions.Item>
						<Descriptions.Item label="完成时间">
							<Typography.Text>
								{dayjs(refundAdjustment?.completeTime).format('YYYY-MM-DD HH:mm:ss')}
							</Typography.Text>
						</Descriptions.Item>
						<Descriptions.Item label="状态">
							<Typography.Text
								style={{ color: refundAdjustmentStatusColorMap[refundAdjustment?.status ?? ''] }}
								strong
							>
								{dict?.order_refund_supplement_status?.[refundAdjustment?.status ?? '']}
							</Typography.Text>
						</Descriptions.Item>
						<Descriptions.Item label="商品明细" className={style.refund_adjustment_table}>
							<TableConfig
								columns={columns}
								dataSource={refundAdjustment?.refundSupplementDetailList.map((item, index) => ({
									...item,
									key: index
								}))}
								pagination={{ hideOnSinglePage: true }}
								scroll={{ x: 1500 }}
								style={{ width: '100%' }}
							/>
						</Descriptions.Item>
					</Descriptions>
				</div>
			</div>
			<div className={style.transaction_bill}>
				<div className={style.transaction_bill_title}>
					<Typography.Text strong>交易账单</Typography.Text>
				</div>
				<div className={style.transaction_bill_content}>
					{transactionBill?.map((item, index) => {
						return (
							<div className={style.transaction_bill_item} key={index}>
								<div
									className={cx(
										style.transaction_bill_item_title,
										style[`transaction_bill_item_title_${item?.tradeType ?? ''}`]
									)}
								>
									<Space>
										<span>
											交易金额：
											<Typography.Text type="warning" style={{ fontSize: 20 }}>
												¥ {toPrice(item?.tradeAmount)}
											</Typography.Text>
											元
										</span>
										<Tag color="processing">{dict.order_trade_bill_scene?.[item?.scene ?? '']}</Tag>
									</Space>
									<span
										className={cx(
											style.transaction_bill_item_type,
											style[`transaction_bill_item_type_${item?.tradeType ?? ''}`]
										)}
									>
										{dict.order_trade_bill_trade_type?.[item?.tradeType ?? '']}
									</span>
								</div>
								<Descriptions column={3} labelStyle={{ color: '#9d9d9d' }}>
									<Descriptions.Item label="交易单号">{item.tradeBillNo || '--'}</Descriptions.Item>
									<Descriptions.Item label="交易客户">{item.walletName}</Descriptions.Item>
									<Descriptions.Item label="交易账户">{item.accountName}</Descriptions.Item>
									<Descriptions.Item label="创建时间">
										{dayjs(item.tradeCreatedTime).format('YYYY-MM-DD HH:mm:ss')}
									</Descriptions.Item>
									<Descriptions.Item label="完成时间">
										{dayjs(item.tradeClosedTime).format('YYYY-MM-DD HH:mm:ss')}
									</Descriptions.Item>
									<Descriptions.Item label="交易状态">
										<Typography.Text
											style={{ color: transactionBillStatusColorMap[item.tradeStatus ?? ''] }}
											strong
										>
											{dict.order_trade_bill_trade_status?.[item.tradeStatus ?? '']}
										</Typography.Text>
									</Descriptions.Item>
								</Descriptions>
							</div>
						)
					})}
				</div>
			</div>
		</div>
	)
}

export default Index
