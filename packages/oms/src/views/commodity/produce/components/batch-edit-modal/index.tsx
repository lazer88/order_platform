import FormRender, { FormInstance, Schema } from '@/components/form-render'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { Button, Modal, Space } from '@shared/deps/antd'
import { FC, useMemo, useRef } from '@shared/deps/react'
import modules from './index.module.scss'
import { ExclamationCircleTwoTone } from '@ant-design/icons'
interface IProps {
	open: boolean
	type: PRODUCE_MODAL_NUMBER
	onClose?: () => void
	num?: number
	dict?: any
	onClick?: (values: any) => void
}

export enum PRODUCE_MODAL_NUMBER {
	/** 供货期 */
	DELIVERY_PERIOD = '1',
	/** 生产基地 */
	PROD_BASE_LIST = '2',
	/** 供货期&生产基地 */
	DELIVERY_PROD = '3'
}

export const PRODUCE_MODAL_NUMBER_MAP = {
	[PRODUCE_MODAL_NUMBER.DELIVERY_PERIOD]: {
		key: PRODUCE_MODAL_NUMBER.DELIVERY_PERIOD,
		label: '供货期'
	},
	[PRODUCE_MODAL_NUMBER.PROD_BASE_LIST]: {
		key: PRODUCE_MODAL_NUMBER.PROD_BASE_LIST,
		label: '生产基地'
	},
	[PRODUCE_MODAL_NUMBER.DELIVERY_PROD]: {
		key: PRODUCE_MODAL_NUMBER.DELIVERY_PROD,
		label: '供货期&生产基地'
	}
}

const BatchEditModal: FC<IProps> = ({ open, onClose, type, dict, num, onClick }) => {
	const formRef = useRef<FormInstance>(null)
	const handleBatch = useMemoizedFn(async () => {
		const values = await formRef.current?.validateFields()
		onClick?.(values)
	})

	const schema = useMemo<Schema>(() => {
		let properties: Schema
		const deliveryPeriodSchema: Schema = {
			deliveryPeriod: {
				title: '供货期(天)',
				widget: 'inputNumber',
				required: true,
				rules: [
					{
						required: true,
						message: '请输入供货期'
					}
				],
				props: {
					min: 1,
					max: 9999,
					precision: 0,
					placeholder: '请输入供货期(天)'
				}
			}
		}
		const prodBaseListSchema: Schema = {
			productionBaseList: {
				title: '生产基地',
				widget: 'select',
				required: true,
				rules: [
					{
						required: true,
						message: '请选择生产基地'
					}
				],
				props: {
					placeholder: '请选择生产基地',
					mode: 'multiple',

					options: dict?.['commodity_production_info_prod_base_value']
				}
			}
		}
		if (type === PRODUCE_MODAL_NUMBER.DELIVERY_PERIOD) {
			properties = deliveryPeriodSchema
		} else if (type === PRODUCE_MODAL_NUMBER.PROD_BASE_LIST) {
			properties = prodBaseListSchema
		} else {
			properties = {
				...deliveryPeriodSchema,
				...prodBaseListSchema
			}
		}
		return {
			displayType: 'row',
			labelCol: 7,
			fieldCol: 17,
			properties
		}
	}, [type, dict])

	return (
		<Modal
			width={360}
			onCancel={onClose}
			destroyOnClose
			open={open}
			title="批量编辑"
			footer={
				<Space>
					<Button onClick={onClose}>取消</Button>
					<Button type="primary" onClick={handleBatch}>
						批量填入
					</Button>
				</Space>
			}
		>
			<div className={modules['batch-edit-wrapper']}>
				<div className={modules['batch-edit-selected']}>
					已选择<span className={modules['batch-edit-selected-color']}>{num}</span>项
				</div>
				<div className={modules['batch-edit-title']}>编辑{PRODUCE_MODAL_NUMBER_MAP[type]?.label}</div>
				<div className={modules['batch-edit-desc']}>
					已勾选商品将填入【{PRODUCE_MODAL_NUMBER_MAP[type]?.label}】
				</div>
				<div className={modules['batch-edit-warning']}>
					<ExclamationCircleTwoTone className={modules['batch-edit-icon']} twoToneColor="#FF5F67" />
					请确认，是否继续？
				</div>
				<FormRender colon={false} ref={formRef} schema={schema} />
			</div>
		</Modal>
	)
}

export default BatchEditModal
