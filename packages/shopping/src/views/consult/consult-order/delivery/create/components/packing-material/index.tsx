import { Button, Form, InputNumber, message, Popconfirm, Table, Typography } from '@shared/deps/antd'
import { FC, useEffect } from '@shared/deps/react'
import { ColumnsType } from '@shared/deps/antd'
import { PlusCircleOutlined, PlusOutlined } from '@ant-design/icons'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import ChooseModal from '@/components/choose-modal'
import { set } from 'lodash'
import { getListSpareMaterialForConsult, pageQuotationForConsult } from '@/api/consult/order'
import { getColumns, getPackingMaterialColumns, IPackingMaterialItem } from './config'
import modules from './index.module.scss'

interface IPackingMaterialProps {
	value?: IPackingMaterialItem[]
	onChange?: (value: IPackingMaterialItem[]) => void
	disabled?: boolean
	idx: number
}

const PackingMaterial: FC<IPackingMaterialProps> = ({ value = [], onChange, disabled, idx, ...rest }) => {
	const form = Form.useFormInstance()
	const [packingMaterialModal, setPackingMaterialModal] = useSetState<{
		open: boolean
		title: string
	}>({
		open: false,
		title: '添加打包物料'
	})

	useEffect(() => {
		if (packingMaterialModal?.open) {
			let { quoteId } = form.getFieldValue('consult')?.[0]
			setPackingMaterialModal({
				title: quoteId?.code + '物料清单' || '选择打包物料'
			})
			// getPackingMaterialList(quoteId?.id || '')
		}
	}, [packingMaterialModal?.open])
	useEffect(() => {
		if (form.getFieldValue('consult')?.[0].quoteId?.isEdit) {
			return onChange?.(value)
		} else {
			onChange?.([])
		}
	}, [form.getFieldValue('consult')?.[0].quoteId])
	const handleAdd = useMemoizedFn(() => {
		let { quoteId } = form.getFieldValue('consult')?.[0]
		if (!quoteId?.id) {
			return message.error('请先选择引用报价单')
		}
		setPackingMaterialModal({ open: true })
		// const newItem: IPackingMaterialItem = {
		// 	id: Date.now(),
		// 	materialName: '',
		// 	materialCode: '',
		// 	unit: '',
		// 	packingQuantity: 0,
		// 	packableQuantity: 0
		// }
		// onChange?.([...value, newItem])
	})

	const handleRemove = useMemoizedFn((index: number) => {
		const newData = value.filter((_, i) => i !== index)

		onChange?.(newData)
	})

	// const handleFieldChange = useMemoizedFn(
	// 	(index: number, field: keyof IPackingMaterialItem, fieldValue: number | null) => {
	// 		const newData = value.map((item, i) => {
	// 			if (i === index) {
	// 				return { ...item, [field]: fieldValue }
	// 			}
	// 			return item
	// 		})

	// 		onChange?.(newData)
	// 	}
	// )

	const tableData = useMemoizedFn(() => value.map((item, index) => ({ ...item, index })))()
	const handleSubmit = useMemoizedFn((records: any) => {
		// return
		const newData = [
			...(records?.map((val: { id: string | number }) => ({
				...val,
				financeQuotationPriceListId: val.id,
				id: value?.find(item => item.financeQuotationPriceListId === val.id)?.id,
				packingQuantity:
					value?.find(item => item.financeQuotationPriceListId === val.id)?.packingQuantity || null
			})) || [])
		]
		console.log('records', records, newData)

		onChange?.(newData)
	})

	return (
		<div>
			<Table
				columns={getColumns(handleRemove, idx, disabled)}
				dataSource={tableData}
				rowKey="id"
				pagination={false}
				scroll={{ x: 750 }}
				size="small"
			/>
			<Button
				className={modules['add-btn']}
				type="link"
				icon={<PlusCircleOutlined />}
				onClick={handleAdd}
				style={{ marginBottom: 16 }}
			>
				新增物料
			</Button>
			<ChooseModal
				visible={packingMaterialModal?.open}
				title={packingMaterialModal.title}
				keyName={'id'}
				type={'checkbox'}
				selectedRowKeys={value?.map(record => record.financeQuotationPriceListId)}
				selectedRow={value?.map(record => ({ ...record, id: record.financeQuotationPriceListId }))}
				// disabledIds={tableData.map(record => record.id) ?? []}
				searchObj={{
					quotationId: form.getFieldValue('consult')?.[0]?.quoteId?.id || ''
				}}
				columns={getPackingMaterialColumns()}
				onSubmit={handleSubmit}
				onClose={() => {
					setPackingMaterialModal({ open: false })
				}}
				getList={getListSpareMaterialForConsult}
			></ChooseModal>
		</div>
	)
}

export default PackingMaterial
