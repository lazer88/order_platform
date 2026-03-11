import { setAttribute, updateAttribute } from '@/api/commodity/attribute'
import { Schema } from '@/components/form-render'
import { CN_BOOLEAN } from '@/const'
import { getDictInfo } from '@/utils/common'
import { AxiosResponse } from 'axios'
import { RefObject } from '@shared/deps/react'
import { dict } from '../config'
import { IResponseData } from '@/interface/api'

const formStatus: Record<string, string> = {
	1: '查看',
	2: '创建',
	3: '编辑'
}

const schema: (config: { type: number; tagRef: RefObject<{ close: () => void }> }) => Schema = ({ type, tagRef }) => ({
	type: 'object',
	displayType: 'row',
	labelCol: 6,
	fieldCol: 18,
	properties: {
		name: {
			type: 'string',
			title: '属性名称',
			placeholder: '请输入属性名称',
			required: true,
			readOnly: type === 1,
			rules: CN_BOOLEAN,
			props: {
				allowClear: true,
				maxLength: 100
			}
		},
		productLine: {
			type: 'string',
			title: '产品线',
			placeholder: '请选择产品线',
			widget: 'select',
			enum:
				dict?.commodity_product_line_value instanceof Array &&
				dict?.commodity_product_line_value?.map((e: { value: string }) => e.value),
			enumNames:
				dict?.commodity_product_line_value instanceof Array &&
				dict?.commodity_product_line_value?.map((e: { label: string }) => e.label),
			rules: type === 2 ? [{ required: true, message: '请选择产品线' }] : void 0,
			readOnly: type !== 2,
			props: {
				allowClear: true
			}
		},
		type: {
			type: 'string',
			title: '属性类型',
			placeholder: '请选择属性类型',
			widget: 'select',
			enum:
				dict?.commodity_property_type instanceof Array &&
				dict?.commodity_property_type?.map((e: { value: string }) => e.value),
			enumNames:
				dict?.commodity_property_type instanceof Array &&
				dict?.commodity_property_type?.map((e: { label: string }) => e.label),
			rules: type === 2 ? [{ required: true, message: '请选择属性类型' }] : void 0,
			readOnly: type !== 2,
			props: {
				allowClear: true
			}
		},
		itemList: {
			type: 'array',
			title: '属性值',
			widget: 'tags',
			readOnlyWidget: 'tags',
			rules: [{ required: type !== 1, message: '请维护属性值' }],
			readOnly: type === 1,
			max: 20,
			props: {
				tagRef
			}
		}
	}
})

const submitHandler: Record<string, (data: object) => Promise<IResponseData<any>>> = {
	2: setAttribute,
	3: updateAttribute
}

export { formStatus, schema, submitHandler }
