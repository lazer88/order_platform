import React, { useMemo } from '@shared/deps/react'
import modules from '../../index.module.scss'
import { DatePicker, Form } from '@shared/deps/antd'
import { WidgetProps } from '@/components/form-render'
import { disabledDate } from '../../handle'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import { TProduct } from '../../interface'
import { toPrice } from '@/utils/common'
import dayjs from '@shared/deps/dayjs'
const Index: React.FC<WidgetProps> = props => {
	let { addons, productLine, FormIndex, state, detail, linkInfo } = props ?? {}
	// console.log(props)
	console.log(addons?.getValues());

	const { goodsList }: { goodsList: TProduct[] } = addons?.getValues() ?? {}
	const { payTotalAmount, thisPayAmount, showThisTxt } = useMemo(() => {
		let showNull = false // 显示暂无
		let showString = false // 显示--.--
		let showZero = false
		let showThisTxt = false // 显示本次文案
		let payTotalAmount = 0 // 订单总金额
		let thisPayAmount = 0 // 本次应付总金额 -- 根据支付比例计算
		let paymentRatio: any = 0 // 支付比例
		if (linkInfo?.isNeedPayForOrder) {
			let value = linkInfo?.payRatio
			paymentRatio = value ? Number(value) : 0
		}
		goodsList?.map(v => {
			if (!v?.commodityPrice && v?.commodityPrice !== '') {
				showNull = true
			} else if (v?.commodityPrice === '' || !linkInfo?.isNeedPayForOrder) {
				showString = true
				if (v?.commodityPrice) {
					showZero = true
				}
			} else if (v?.commodityPrice) {
				payTotalAmount += Number(v?.commodityPrice) * Number(v?.commodityTotalQty)
				if (!linkInfo?.isNeedPayForOrder) {
					showZero = true
				} else {
					thisPayAmount +=
						Number(Math.round(Number(Number(v?.commodityPrice) * paymentRatio) * 100) / 100) *
						v?.commodityTotalQty
					showThisTxt = paymentRatio < 1
				}
			}
		})
		console.log('payTotalAmount', payTotalAmount)

		return {
			payTotalAmount: showNull ? '暂无' : showString ? '￥--.--' : '￥' + toPrice(payTotalAmount),
			thisPayAmount: showNull
				? '暂无'
				: showZero
					? '￥' + toPrice(0)
					: showString
						? '￥--.--'
						: '￥' + toPrice(thisPayAmount),
			showThisTxt
		}
	}, [goodsList])
	return (
		<div>
			<div className={modules.summarize}>
				<Form.Item
					label="预计发货日期"
					style={{ width: '400px' }}
					name={['plannedDeliveryTime']}
					rules={[{ required: true, message: '请选择预计发货日期' }]}
					initialValue={dayjs(+new Date() + 86400000)}
				>
					<DatePicker disabledDate={disabledDate} />
				</Form.Item>
				<div className={modules.orderData}>
					<div>
						已选择
						<span>{goodsList?.length}</span>项<i style={{ marginRight: '8px' }}></i> 共
						<span>
							{goodsList?.reduce(
								(sum: any, current: { commodityTotalQty: any }) => sum + current.commodityTotalQty,
								0
							)}
						</span>
						件
					</div>
					<div>
						订单总金额：
						<em>{payTotalAmount} </em>
					</div>
					{(state?.isEdit && detail?.actualPaymentAmount != 0) || detail?.contractInfoId ? (
						<></>
					) : (
						<div style={{ position: 'relative' }}>
							{showThisTxt ? '本次' : ''}应付总金额：
							<em>{thisPayAmount}</em>
							{payTotalAmount == '暂无' ||
								payTotalAmount != thisPayAmount ||
								thisPayAmount == '￥--.--' ||
								thisPayAmount == '￥0.00' ? (
								<div className={modules.tips}>
									<ExclamationCircleOutlined
										style={{
											color: '#FF0000',
											marginRight: '4px'
										}}
									/>
									未付金额需在后续环节支付
								</div>
							) : (
								<></>
							)}
						</div>
					)}
				</div>
			</div>
		</div>
	)
}
export default Index
