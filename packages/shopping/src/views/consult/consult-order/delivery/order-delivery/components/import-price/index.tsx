import React, { forwardRef, useImperativeHandle, useMemo, useRef, useState } from '@shared/deps/react'
import { Button, Form, Modal, Table, message } from '@shared/deps/antd'
import { productColumns, productFormConfig, tableListKey } from './config'
import type { TProductColumns } from './types.ts'
import { secondOrderConsultClientImportSure } from '@/api/consult/order-fob'
import UploadModal from './device-import'
import { useMemoizedFn } from 'ahooks'
import FormRender, { FormInstance } from '@/components/form-render'

export interface IImportPriceProps {
	showType?: 'approval' | 'adjust'
	showTablePrice?: boolean
	// 当前详情数据（仅用到 replyDeviceDetailsVO 和 invisibleFieldTags）
	detail?: {
		invisibleFieldTags?: string[]
		replyDeviceDetailsVO?: {
			deviceDetailVOList?: TProductColumns[]
		}
	}
	// 关键信息
	consultId?: number
	processInstanceId?: string | number
	taskKey?: string
	replyId?: number
	// 列表变更回调（替换或合并时通知父级）
	onChange?: (nextList: TProductColumns[]) => void
}

/**
 * 导入价格组件（二类产品列表 + 设备明细导入）
 * - 支持审批态与调整价格态
 * - 使用统一的 UploadModal 组件进行三步导入
 * - 成功后更新表格并同步 Form 值
 */

interface IRef {
	validateFields: () => Promise<any>
}

const ImportPrice: React.ForwardRefRenderFunction<IRef, IImportPriceProps> = (props, ref) => {
	const { showTablePrice = true, detail, onChange, consultId, replyId } = props

	const [form] = Form.useForm()
	const ortherForm = useRef<FormInstance>(null) // 产品其他信息表单
	const [flag, setFlag] = useState(0)
	const [uploadVisible, setUploadVisible] = useState(false)

	const list = useMemo(() => detail?.replyDeviceDetailsVO?.deviceDetailVOList ?? [], [detail])
    console.log('flag', flag)
	const validateFields = useMemoizedFn(async () => {
		let values = await form.validateFields()
		let otherValues = await ortherForm.current?.validateFields()
		values.deviceDetailDTOList?.forEach((i: any) => {
			i.consultOrderDeliveryId = consultId
			i.consultOrderDeliveryReplyId = replyId
			i.productType = i.productType === '非标' ? 2 : i.productType === '标准' ? 1 : undefined
		})
		values = {
			...values,
			...otherValues,
			replyId,
			deliveryConsultId: consultId
		}
		return values
	})

	useImperativeHandle(ref, () => ({
		validateFields
	}))

	// 构造 Form.setFieldsValue 的对象
	const buildFormValues = (rows: TProductColumns[]) => {
		const values: Record<number, any> = {}
		rows.forEach((r, i) => {
			values[i] = {
				series: r.series,
				deviceDetailId: r.deviceDetailId,
				greeCommodityModel: r.greeCommodityModel,
				deviceNum: r.deviceNum,
				unitModel: r.unitModel,
				productType: r.productType,
				deliveryTime: r.deliveryTime,
				ratedAirflow: r.ratedAirflow,
				quantity: r.quantity,
				factoryForm: r.factoryForm,
				factoryPrice: r.factoryPrice,
				unitPriceInclTax: r.unitPriceInclTax,
				unitElectricalPriceInclTax: r.unitElectricalPriceInclTax,
				unitSparePartsPriceInclTax: r.unitSparePartsPriceInclTax,
				totalUnitPriceInclTax: r.totalUnitPriceInclTax,
				subtotalInclTax: r.subtotalInclTax,
				assemblyFeeTotalInclTax: r.assemblyFeeTotalInclTax
			}
		})
		return values
	}

	// 审批态导入确认后，替换整表数据
	const applyApprovalSuccessData = (data: TProductColumns[] = []) => {
		// 后端可能返回 productType 为文本，统一转为 1/2
		const normalized = (data || []).map(d => ({
			...d,
			productType:
				typeof d.productType === 'string'
					? d.productType === '非标'
						? 2
						: d.productType === '标准'
						? 1
						: undefined
					: d.productType
		}))
		form.resetFields()
		form.setFieldsValue(buildFormValues(normalized))
		onChange?.(normalized)
		message.success('导入成功，已更新设备明细')
	}

	const summary = useMemoizedFn(data => {
		if (!form) return <></>
		let quantityKey = 0
		let totalSubtotalInclTaxKey = 0
		let assemblyFeeTotalInclTaxKey = 0
		tableColumns?.map((v, index) => {
			if (v.title === '数量') {
				quantityKey = index
			}
			if (v.title === '小计（含税）元') {
				totalSubtotalInclTaxKey = index
			}
			if (v.title === '拼装费总价（含税）元') {
				assemblyFeeTotalInclTaxKey = index
			}
		})
		let totalQuantity = 0
		let totalAssemblyFeeTotalInclTax = 0
        let totalSubtotalInclTax = 0
		data?.map((val: any) => {
			totalQuantity += Number(val.quantity)
			totalAssemblyFeeTotalInclTax += Number(val.assemblyFeeTotalInclTax)
            totalSubtotalInclTax += Number(val.subtotalInclTax)
        })
		return (
			<Table.Summary.Row>
				<Table.Summary.Cell index={0} colSpan={quantityKey}>
					总计
				</Table.Summary.Cell>
				<Table.Summary.Cell
					index={1}
					colSpan={
						totalSubtotalInclTaxKey
							? totalSubtotalInclTaxKey - quantityKey
							: assemblyFeeTotalInclTaxKey
							? assemblyFeeTotalInclTaxKey - (totalSubtotalInclTaxKey || quantityKey)
							: undefined
					}
				>
					{totalQuantity}
				</Table.Summary.Cell>
				<Table.Summary.Cell
					index={1}
					colSpan={
						assemblyFeeTotalInclTaxKey ? assemblyFeeTotalInclTaxKey - totalSubtotalInclTaxKey : undefined
					}
				>
					{Math.round(totalSubtotalInclTax * 100) / 100}
				</Table.Summary.Cell>
				<Table.Summary.Cell index={1}>
					{Math.round(totalAssemblyFeeTotalInclTax * 100) / 100}
				</Table.Summary.Cell>
			</Table.Summary.Row>
		)
	})

	// 打开上传（存在数据时给出覆盖确认）
	const handleOpenUpload = (res: any) => {
		if ((list?.length ?? 0) > 0) {
			Modal.confirm({
				title: '导入设备明细',
				content: '表格已有数据，再次导入将覆盖原数据。导入后将清空原有表格数据，你还要继续吗？',
				okText: '继续导入',
				cancelText: '取消',
				onOk: () => enterImportData(res)
			})
			return
		}
	}

	//审批确认导入数据
	const enterImportData = useMemoizedFn(async (fileData: any) => {
		let res: any = await secondOrderConsultClientImportSure({
			successKey: fileData?.successDataKey
		})
		form?.setFieldsValue({
			[tableListKey]: res?.data || []
		})
	})

	const tableColumns = useMemo(() => {
		return productColumns(() => {}, showTablePrice)
	}, [showTablePrice])

	return (
		<div>
			<div>
				<div style={{ width: 180, marginRight: 7 }}>二类产品列表:</div>
				<div className="mt-16">
					<Button type="primary" style={{ marginBottom: 20 }} onClick={() => setUploadVisible(true)}>
						导入设备明细
					</Button>
					<Form form={form} component={false}>
						<Form.List name={tableListKey}>
							{(fields, { remove }) => {
								const v = form.getFieldValue(tableListKey)
								return (
									<Table
										style={{ marginBottom: 20 }}
										columns={productColumns(remove, showTablePrice, setFlag)}
										rowKey={record => (record as any)?.deviceDetailId || JSON.stringify(record)}
										dataSource={v ?? []}
										summary={() => {
											const formData = form.getFieldValue(tableListKey) || []
											return summary(formData)
										}}
										pagination={false}
										scroll={{ x: 1500 }}
									/>
								)
							}}
						</Form.List>
					</Form>
					<FormRender
						ref={ortherForm}
						initialValues={{
							requestValidityPeriod: 3,
							quoteIncludesTax: 13,
							additionalNotes:
								'1.机组报价含运费（运输车辆由发运方选定，若由于现场条件限制或其他原因导致指定车辆类型，由此产生的差价需购买方承担）；\u000A2.设备使用地西藏、新疆在本报价基础上涨15%，青海、海南在本报价基础上涨10%；\u000A3.软件非标准项目；\u000A4.此项目台预计交货期   天(不含法定节假日)；'
						}}
						schema={productFormConfig()}
					></FormRender>
				</div>
			</div>

			{uploadVisible && (
				<UploadModal
					consultId={consultId}
					replyId={replyId}
					visible={uploadVisible}
					onClose={() => setUploadVisible(false)}
					title={'设备明细'}
					hasTip={true}
					stepsTitle={['上传文件', '确认导入']}
					uploadConfig={{
						accept: '.xlsx', // 文件类型
						max: 1,
						maxFileSize: 1024 * 1024
					}}
					onSuccess={async (res: any) => {
						console.log('res', res)
						setUploadVisible(false)
						let formData = await form?.getFieldsValue()
						if (formData?.[0]) {
							handleOpenUpload(res)
							return
						}
						enterImportData(res)
					}} // 成功
				/>
			)}
		</div>
	)
}

export default forwardRef(ImportPrice)
