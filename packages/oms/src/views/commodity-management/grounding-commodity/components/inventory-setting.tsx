import FormRender, { FormInstance, WidgetProps, Schema } from '@/components/form-render'
import React, { useState, useEffect, useRef, RefObject } from '@shared/deps/react'
import {
	Space,
	InputNumber
} from '@shared/deps/antd'
import TitleBar from '@/components/title-bar'
import Drawer from '@/components/drawer'
import InventoryTable from './inventory-table'
import modules from './create.module.scss'
import { getStock } from '@/api/commodity-management'
interface State {
	id: number
	editState?: any
}
interface Item {
	message?: string
	min?: number
	max: string
	id: number
	commId: number
}
interface props {
	id?: number | React.Key[]
	open?: any
	list?: Item[]
	onOk: Function
	commId?: number
	type?: number
	close: () => void
}
interface EditableCellProps extends React.HTMLAttributes<HTMLElement> {
	editing: boolean
	dataIndex: string
	record: Item
	index: number
	options: { label: string; value: string }[]
	children: React.ReactNode
}

// interface
export default function Index(props: props) {
	const { id, commId, open, onOk, close } = props
	const formRef = useRef<FormInstance>(null)
	const [editingKey, setEditingKey] = useState('')

	const formList: Schema = {
		type: 'object',
		column: 1,
		labelWidth: 100,
		displayType: 'row',
		properties: {
			title_one: {
				type: 'string',
				width: '100%',
				widget: 'titleBar',
				props: {
					label: '库存显示',
					style: { marginBottom: '0px', fontWeight: 'bold' }
				}
			},
			displayStatus: {
				// 已选配置
				title: '库存显示',
				widget: 'switch',
				column: 3,
				required: true,
				props: {
					checkedChildren: '已启用',
					unCheckedChildren: '已停用'
				},
				width: 150,
				default: false
			},
			displayType: {
				// 显示类型
				type: 'number',
				enum: [1, 2],
                enumNames: ['数量', '自定义'],
                default: 1,
				title: '显示类型',
				hidden: '{{formData.displayStatus !== true}}',
				required: true,
				rules: [
					{
						validator: (_, value) => {
							if (!value || value == 0) {
								return false
							}
							return true
						},
						message: '请选择显示类型'
					}
				]
			},
			displayCustomList: {
				widget: 'tTable',
				type: 'array',
				required: true,
				props: {},
				validateTrigger: 'onSubmit',
				hidden: '{{formData.displayStatus !== true || formData.displayType != 2}}',
				rules: [
					{
						validator: (_, value) => {
							if (!value || value[value.length - 1].min != 0) {
								return false
							}
							return true
						},
						message: '请保存自定义内容'
					}
				]
			},
			title_tow: {
				type: 'string',
				width: '100%',
				// hidden: state?.type !== 'add',
				//
				widget: 'titleBar',
				props: {
					label: '无库存接单',
					style: { marginBottom: '0px', fontWeight: 'bold' }
				}
			},
			isOrder: {
				// 已选配置
				title: '无库存接单',
				type: 'boolean',
				widget: 'switch',
				column: 3,
				props: {
					width: 80,
					checkedChildren: '已启用',
					unCheckedChildren: '已停用'
				},
				default: false,
				required: true,
			},
			maxOrderQuantity: {
				required: true,
				title: '库存≤',
				type: 'number',
				max: 99999,
				default: 0,
				hidden: '{{formData.isOrder == true}}',
				widget: 'CaptchaInput'
			}
		}
	}
	const titleBar = (props: { label: string }) => (
		<TitleBar
			label={
				<span
					style={{ margin: '0' }}
				>
					<span style={{ fontWeight: 'bold' }}>
						{props.label}
					</span>
				</span>
			}
			style={{
				marginBottom: '0px',
				...(['无库存接单'].includes(props.label)
					? { marginTop: '64px' }
					: {})
			}}
		/>
	)
	const tTable = (props: any) => <InventoryTable editingKeys={editingKey} setEditingKeys={setEditingKey} {...props} />

	const CaptchaInput: React.FC<WidgetProps> = props => {
		const { value, onChange } = props
		return (
			<Space>
				<InputNumber controls={false} value={value} style={{ width: 80 }} onChange={e => onChange(e)} />
				不可接单
			</Space>
		)
	}
	const submit = () => {
		formRef?.current?.validateFields().then(async res => {
			const data = {
				...(typeof id == 'number' ? { shelfId: id, commodityId: commId } : { shelfIdList: id }),
				stockConfigInfo: {
					displayCustomList: res.displayCustomList,
					displayStatus: !res.displayStatus ? 0 : 1,
					displayType: res.displayType,
					maxOrderQuantity: res.maxOrderQuantity,
					isOrder: !res.isOrder ? 0 : 1
				}
			}
			onOk(data)
		})
	}
    useEffect(() => {
        if (typeof id == 'number') {
			getStock(id).then(res => {
				const data = {
					...res.data,
					displayStatus: res.data.displayStatus == 1 ? true : false,
					isOrder: res.data.isOrder == 1 ? true : false,
					displayCustomList: res.data.displayCustomItemList || [{ id: '1', min: 0, initial: true }]
                }
                formRef?.current?.setValues(data)
			})
		}
    }, [id])
    const watch = {
		'#': (formData: object) => {
			console.log(formData)
        },
        displayStatus: (value: boolean) => {
            // if (value) {
            //     formRef?.current?.setValues({
            //         displayType: 2,
            //         displayCustomList:[{ id: '1', min: 0, initial: true }]
            //     })
            // }
        }
	}
	return (
		<>
			<Drawer
				title={<span style={{ fontWeight: 'bold' }}>{typeof id == 'number' ? '设置库存' : '批量设置库存'}</span>}
				open={open}
				onOk={submit}
				onClose={close}
				width={600}
			>
				{
					typeof id !== 'number' &&
					<div style={{ textAlign: 'right' }}>
						已选择<span style={{ color: '#503FA6' }}>{id?.length}</span>项
					</div>
				}
                <FormRender
                    watch={watch}
                    className={modules.content}
					style={{ width: '100%' }}
					ref={formRef}
					validateTrigger="onSubmit"
					colon={false}
					schema={formList}
					widgets={{
						titleBar,
						tTable,
						CaptchaInput
					}}
				/>
			</Drawer>
		</>
	)
}
