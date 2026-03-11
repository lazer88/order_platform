import { useBoolean } from '@/hooks'
import { getDictInfo } from '@/utils/common'
import { Button, Descriptions, Form, Input, InputNumber, message, Modal, Select, Space, Table, Typography } from '@shared/deps/antd'
import React, { useEffect, useRef, useState } from '@shared/deps/react'
import FormRender, { FormInstance, Schema } from '../form-render'
import TitleBar from '../title-bar'
import { schema } from './const'
import { getOrderLineCustomized } from '@/api/order-management/order/order-detail'

interface Iprops {
	attribute?: string | number
	commodityId: number
	commodityKey?: string | number //购物车商品key
	commodityModel: string
	commodityCode: string
	open: boolean
	onClose: Function
}
interface DataType {
	key: string
	type?: number
	nonstandardPointItemId?: number
	instruction?: string
	deliveryPeriod?: number
	detail?: string
	errorText?: string
	failType?: number
}

export default function index(props: Iprops) {
	const { open, attribute,  commodityId, commodityKey, commodityModel, commodityCode } = props
	const formRef = useRef<FormInstance>(null)
	const [form] = Form.useForm()
	const [tableData, setTableData] = useState<DataType[]>([])
	const [userCustomizationFlag, setUserCustomizationFlag] = useBoolean(false)

	const getList = () => {
		getOrderLineCustomized(props.commodityId)
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
					const {  orderInfoLineCustomizedDTO, orderInfoLineCustomizedFileDTOS,orderInfoLineCustomizedItemDTOS } = data
					const { isUserCustomization, userCustomizationContent } = orderInfoLineCustomizedDTO
					let tableArr = orderInfoLineCustomizedItemDTOS?.map(
						({
							id,
							name,
							instruction,
							deliveryPeriod,
							detail
						}: {
							id: number
							name: string
							instruction: string
							deliveryPeriod: number
							detail: string
						}) => ({ key: id, name, instruction, deliveryPeriod, detail })
					)
					let fileArr = orderInfoLineCustomizedFileDTOS?.map(
						({ id, fileUrl, fileName }: { id: number; fileUrl: string; fileName: string }) => ({
							id,
							name: fileName
						})
					)

					setTableData(tableArr)
					formRef.current?.setValueByPath?.('tableContent', tableArr)
					formRef?.current?.setValueByPath?.('fileList', fileArr)
					isUserCustomization &&  setUserCustomizationFlag.on()
					formRef?.current?.setValueByPath?.('userCustomizationFlag', +isUserCustomization)
					formRef?.current?.setValueByPath?.('userCustomizationContent', userCustomizationContent)

				}
			})
			.finally(() => {})
	}
	useEffect(() => {
		if (props.open) {
			getList()
		}
	}, [props.open])
	// const onGetItemListByCommodityId = (id: number) => {
	// getItemListByCommodityId(+id).then((res: any) => {
	// 	const { code, data } = res
	// 	if (code === '00000') {
	// 		let options = data?.map(
	// 			(i: { id: number; name: string; instruction: string; deliveryPeriod: number }) => {
	// 				const obj = {
	// 					nonstandardPointItemId: i.id,
	// 					name: i.name,
	// 					instruction: i.instruction,
	// 					deliveryPeriod: i.deliveryPeriod
	// 				}
	// 				return obj
	// 			}
	// 		)
	// 		setDotOption([...options])
	// 	}
	// })
	// }
	const columns = [
		{
			title: '序号',
			dataIndex: 'key',
			width: 70,
			render: (text: string, record: DataType, index: number) => <>{index + 1}</>
		},
		{
			title: '非标点',
			width: 250,
			dataIndex: 'name',
			editable: true
		},
		{
			title: '非标点说明',
			width: 300,
			dataIndex: 'instruction'
		},
		{
			title: '供货期',
			width: 150,
			dataIndex: 'deliveryPeriod',
			render: (text: number, record: DataType) => <>{text || text == 0 ? `${text}天` : ''}</>
		},
		{
			title: '详细描述',
			width: 300,
			dataIndex: 'detail'
		}
	]
	const editTable = () => (
		<Form form={form} component={false}>
			<Table columns={columns} dataSource={tableData} rowKey={(record: any) => record.key} pagination={false} />
		</Form>
	)
	const titleBar = (props: any) => <TitleBar {...props} />
	const content = () => {
		const obj = [
			{ label: '型号', value: commodityModel },
			{ label: '编码', value: commodityCode }
		]
		return (
			<Descriptions style={{ width: '80%', margin: 'auto' }}>
				{obj.map((i: any) => {
					return (
						<Descriptions.Item key={i.label} label={i.label}>
							{i.value}
						</Descriptions.Item>
					)
				})}
			</Descriptions>
		)
	}
	// 关闭抽屉
	const onCloseDrawer = () => {
		// formRef.current?.resetFields()
		// setTableData([])
		props.onClose()
	}
	return (
		<>
			<Modal
				width={1200}
				title={'定制要求'}
				open={open}
				onCancel={onCloseDrawer}
				footer={[
					<Button key="back" onClick={onCloseDrawer}>
						关闭
					</Button>
				]}
			>
				<FormRender
					ref={formRef}
					colon={false}
					schema={schema(userCustomizationFlag)}
					widgets={{ titleBar, content, editTable }}
				/>
			</Modal>
		</>
	)
}
