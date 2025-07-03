import { FormInstance, Schema } from '@/components/form-render'
import { CN_BOOLEAN } from '@/const'
import { RangePickerProps } from 'antd/lib/date-picker'
import dayjs from '@shared/deps/dayjs'
import { RefObject } from '@shared/deps/react'

const disabledDate: RangePickerProps['disabledDate'] = current => {
	return current && current < dayjs().subtract(1, 'days').endOf('day')
}

export const getAddSchema = (formRef: RefObject<FormInstance>) => {
	const schema: Schema = {
		type: 'object',
		column: 4,
		displayType: 'row',
		properties: {
			priceName: {
				title: '价格表名称',
				type: 'string',
				span: 12,
				max: 100,
				placeholder: '请输入价格表名称',
				required: true,
				rules: CN_BOOLEAN
			},
			startTime: {
				title: '开始时间',
				type: 'string',
				span: 6,
				widget: 'datePicker',
				required: true,
				props: {
					disabledDate: disabledDate
				}
			},
			endTime: {
				title: '结束时间',
				type: 'string',
				span: 6,
				widget: 'datePicker',
				required: true,
				rules: [
					{
						validator: (_: any, value: string) => {
							const startVal = new Date(formRef.current?.getValues().startTime).getTime() / 1000
							const endVal = new Date(value).getTime() / 1000
							if (startVal && endVal && endVal < startVal) {
								throw new Error('结束时间需大于等于开始时间')
							}
							return true
						}
					}
				],
				props: {
					disabledDate: disabledDate
				}
			},
			remark: {
				title: '备注说明',
				type: 'string',
				max: 100,
				span: 24,
				placeholder: '请输入备注说明',
				rules: CN_BOOLEAN
			}
		}
	}
	return schema
}
