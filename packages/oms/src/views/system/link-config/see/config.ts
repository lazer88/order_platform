import { Schema } from '@/components/form-render'
import { DictHandler } from '@/utils/common'
import { getHistoryVersionInfo, getNewVersionInfo } from '@/api/system/line-config'
import { customerList } from '../create/config'

type DictProps = Record<string, { value: string; label: string }[] | null>

const key = 'tool_link_type,order_type,commodity_product_line_value,admin_company_type,customer_scale'

const dict = await DictHandler(key, { valueToNumber: true })

const schema: Schema = {
	type: 'object',
	displayType: 'row',
	readOnly: true,
	column: 4,
	labelCol: 6,
	fieldCol: 18,
	properties: {
		lineInfo: {
			span: 24,
			type: 'html',
			widget: 'titleBar',
			props: {
				label: '链路信息'
			}
		},
		name: {
			type: 'string',
			title: '链路名称'
		},
		version: {
			type: 'string',
			title: '版本号'
		},
		useConditions: {
			span: 24,
			fieldCol: 24,
			type: 'html',
			widget: 'titleBar',
			default: 1,
			props: {
				label: '使用条件'
			}
		},
		productLine: {
			type: 'string',
			title: '产品线',
			widget: 'select',
			enum: dict?.commodity_product_line_value?.map(e => e.value),
			enumNames: dict?.commodity_product_line_value?.map(e => e.label)
		},
		orderType: {
			type: 'string',
			title: '订单类型',
			widget: 'select',
			enum: dict?.order_type?.map(e => e.value),
			enumNames: dict?.order_type?.map(e => e.label)
		},
		companyType: {
			type: 'string',
			title: '公司类型',
			hidden: '{{!formData.companyType}}',
			widget: 'select',
			enum: dict?.admin_company_type?.map(e => e.value),
			enumNames: dict?.admin_company_type?.map(e => e.label)
		},
		selectChannel: {
			type: 'string',
			title: '指定公司',
			hidden: '{{!formData.selectChannel}}'
		},
		customerScale: {
			type: 'string',
			title: '客户规模',
			hidden: '{{!formData.customerScale}}',
			widget: 'select',
			enum: dict?.customer_scale?.map(e => e.value),
			enumNames: dict?.customer_scale?.map(e => e.label)
		},
		selectCustomer: {
			type: 'string',
			title: '指定客户',
			hidden: '{{!formData.selectCustomer}}'
		},
		linkConfig: {
			span: 24,
			className: 'line-config-title-bar',
			type: 'html',
			widget: 'titleBar',
			props: {
				label: '链路配置'
			}
		}
	}
}

const getLinkInfo = <T = any>(id: number, version?: number) => {
	return new Promise<{ data: T }>((resolve, reject) => {
		if (version) {
			getHistoryVersionInfo<T>({ linkVersionId: id }).then(resolve).catch(reject)
		} else {
			getNewVersionInfo<T>({ linkId: id }).then(resolve).catch(reject)
		}
	})
}

export { dict, schema, getLinkInfo }
