import { showStringByLength } from '@/utils/common'
import { ICommodityTableItem } from '@/views/send-out-goods/send-order/add/interface'
import { Form, Popover } from '@shared/deps/antd'
import React, { FC } from '@shared/deps/react'

interface IProps {
	record: ICommodityTableItem
	index: number
}

const CommodityCode: FC<IProps> = (props: IProps) => {
	const { record, index } = props
	const { commodityCode } = record ?? {}
	return (
		<Form.Item
			name={[index, 'commodityCode']}
			rules={[
				{
					validator: async (rule, value) => {
						if (commodityCode === null) {
							throw new Error('未有商品编码，无法发货，请移除')
						}
					}
				}
			]}
		>
			{commodityCode === null ? '暂无' : showStringByLength(commodityCode, 12)}
		</Form.Item>
	)
}

export default React.memo(CommodityCode)
