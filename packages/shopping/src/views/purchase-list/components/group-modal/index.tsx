import FormRender, { FormInstance, Schema } from '@/components/form-render'
import { CN_RULES_BOOLEAN, REG_EXP } from '@/const'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { Modal } from '@shared/deps/antd'
import { FC, useEffect, useMemo, useRef } from '@shared/deps/react'
import { PURCHASE_MODAL_TYPE } from '../../config'
import { BaseOptionType } from '@shared/deps/antd'

interface IProps {
	open?: boolean
	type: PURCHASE_MODAL_TYPE
	onCancel?: () => void
	onClick?: (value?: any) => void
	groupList?: BaseOptionType
	groupName?: string
}

const PurchaseGroupModal: FC<IProps> = ({ type, open, onCancel, onClick, groupList, groupName }) => {
	const formRef = useRef<FormInstance>(null)

	useEffect(() => {
		if (!open) {
			formRef.current?.resetFields()
		} else {
			if (groupName && type === PURCHASE_MODAL_TYPE.RENAME) {
				setTimeout(() => { // 等待form初始化完成
					formRef.current?.setValues({
						name: groupName
					})
				})
			}
		}
	}, [open, groupName])

	const PURCHASE_MODAL_TYPE_MAP = useMemo<
		Record<
			PURCHASE_MODAL_TYPE,
			{
				title: string
				schema?: Schema
			}
		>
	>(() => {
		const addSchema: Schema = {
			type: 'string',
			title: '分组名称',
			required: true,
			widget: 'input',
			rules: [
				{
					required: true,
					message: '请输入分组名称'
				},
				{
					validator: (_: any, value: string) => {
						if (value && (!REG_EXP[7].test(value) || /\s+/g.test(value))) {
							throw new Error('请输入中英文、数字、标点符号、特殊符号')
						}
						return true
					}
				}
			],
			props: {
				maxlength: 15,
				placeholder: '请输入分组名称（15字符内）'
			}
		}
		return {
			[PURCHASE_MODAL_TYPE.ADD]: {
				title: '新增分组',
				schema: {
					name: addSchema
				}
			},
			[PURCHASE_MODAL_TYPE.RENAME]: {
				title: '重命名分组',
				schema: {
					name: addSchema
				}
			},
			[PURCHASE_MODAL_TYPE.CHANGE]: {
				title: '更改分组',
				schema: {
					groupId: {
						title: '移入分组',
						required: true,
						widget: 'select',
						rules: [
							{
								required: true,
								message: '请选择移入分组'
							}
						],
						props: {
							placeholder: '请选择移入分组',
							options: groupList
						}
					}
				}
			}
		}
	}, [groupList, type])

	const handleOk = useMemoizedFn(async () => {
		const values = await formRef.current?.validateFields()
		if (type === PURCHASE_MODAL_TYPE.CHANGE) {
			const group = groupList?.find((i: { label: string; value: string }) => i.value === values?.groupId)
			// 将名字带出去回显
			if (group) {
				values.name = group.label
			}
		}
		onClick?.(values)
	})

	const schema = useMemo(() => {
		return {
			displayType: 'row',
			labelCol: 6,
			fieldCol: 18,
			properties: PURCHASE_MODAL_TYPE_MAP[type].schema
		}
	}, [PURCHASE_MODAL_TYPE_MAP])

	return (
		<Modal
			onCancel={onCancel}
			onOk={handleOk}
			destroyOnHidden
			open={open}
			title={PURCHASE_MODAL_TYPE_MAP[type].title}
		>
			<FormRender ref={formRef} schema={schema} />
		</Modal>
	)
}

export default PurchaseGroupModal
