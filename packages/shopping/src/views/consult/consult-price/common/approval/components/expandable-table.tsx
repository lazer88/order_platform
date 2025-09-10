import { Button, Form, Input, InputNumber, message, Select, Table, Typography, type TableColumnsType } from '@shared/deps/antd'
import { ExclamationCircleOutlined, PlusCircleOutlined } from '@ant-design/icons'
import { getDictDetails, inputLimitedReg } from '@/utils/common'
import SearchCode from './search-code'
import { useState } from '@shared/deps/react'
import dayjs from '@shared/deps/dayjs'
import UploadModal from '@/components/import-modal'
import {
	uploadMaterialImportFile,
	getMaterialFailData,
	getMaterialImportFileTemplate,
	getMaterialImportSuccessData
} from '@/api/consult/price'

interface ExpandedDataType {
	commodityCode?: string
	commodityProductionCode?: string
	consultOrderPriceId?: number
	consultOrderPriceItemId?: number
	id?: number
	modelOrName?: string
	qty?: number
	type?: number
    key?: number
    warningMsg?: string
}

interface IProps {
	record: any
	form: any
	index: number
	channelId?: number
	fieldName?: string
    type: string //view edit
    onSetImport: Function
}
const dict = await getDictDetails('consult_adjustment_type', undefined, undefined, true)

export type IMaterialItem = {
    commodityCode?: string
    model?: string
    productionCode?: string
    qty?: number
    skuName?: string
    type: number
    unit?: string
    signalCode?: string
    warningMsg?: string
}
export default ({ form, type, fieldName, record, onSetImport }: IProps) => {
	const TYPE = fieldName || 'materialDetailList'
	const [showImportModal, setShowImportModal] = useState<boolean>(false)
	const [errObj, setErrObj] = useState<{ [key: string]: string }>({})
    const onSetModel = (idx: number, item: any) => {
        const reg = /[^0-9]/g
		const obj = form.getFieldValue([TYPE, idx])
		form.setFieldValue([TYPE, idx], {
			...obj,
			commodityCode: item.commodityCode,
			commodityProductionCode: item.productionCode,
			modelOrName: reg.test(item.productionCode[0]) ? item.model :item.skuName ,
            unit: item.unit,
            warningMsg: item.warningMsg,
            signalCode: item.signalCode
		})
		setErrObj({
			...errObj,
			[item.productionCode + obj.key]: item.tipMsg
		})
	}
	const handleImportItems = (data: IMaterialItem[]) => {
		onSetImport(data)
		setShowImportModal(false)
	}
	const columns = ({ remove }: any): TableColumnsType<ExpandedDataType> => {
		return type == 'edit'
            ? [
                {
                    title: '序号',
                    render: (_,record, index) => index+1
                },
					{
						title: '操作',
						render: (_, record, index) => {
							return (
								<>
									{record.type == 3 ? (
										'--'
									) : (
										<Typography.Link
											type="danger"
											onClick={() => {
												setErrObj({
													...errObj,
													[`${(record?.commodityProductionCode as string) + record?.key}`]: ''
												})
												remove?.(index)
											}}
										>
											删除
										</Typography.Link>
									)}
								</>
							)
						}
					},
					{
						title: '类型',
						dataIndex: 'type',
						width: 120,
						render: (_, record, index) => (
							<Form.Item
								name={[index, 'type']}
								initialValue={_}
								rules={[{ required: true, message: '请选择类型' }]}
							>
								<Select
									placeholder="请选择"
									options={
										_ != 3
											? dict.filter((i: { value: number; name: string }) => i.value != 3)
											: dict
									}
									disabled={_ == 3}
								></Select>
							</Form.Item>
						)
					},
					{
						title: '生产用编码',
						width: 250,
						dataIndex: 'commodityProductionCode',
						render: (_, record, index) => (
							<Form.Item shouldUpdate>
								{({ getFieldValue }) => {
                                    const isCustomize = getFieldValue(TYPE)
                                    return (
                                        <>
										<Form.Item
											validateStatus={
												errObj[
													isCustomize[index]?.commodityProductionCode +
														isCustomize[index]?.key
												]
													? 'error'
													: undefined
											}
											help={
												errObj[
													isCustomize[index]?.commodityProductionCode +
														isCustomize[index]?.key
												] || undefined
											}
											name={[index, 'commodityProductionCode']}
											initialValue={isCustomize[index]?.commodityProductionCode}
											rules={[
												{ required: true, message: '请输入生产用编码' },
												{
													validator: async (_: any, value: string) => {
														const reg = /[^a-zA-Z0-9]/g
														if (value && reg.test(value)) {
															throw new Error('请输入英文或数字')
														}
														return true
													}
												},
												{
													validator: async (_: any, value: string) => {
														const reg = /[^0-9]/g
														if (
															value &&
															reg.test(value.substring(0, 1)) &&
															isCustomize[index]?.type < 3
														) {
															throw new Error('请输入物料')
														}
														return true
													}
												},
												{
													validator: async (_: any, value: string) => {
														const reg = /[^a-zA-Z]/g
														if (
															value &&
															reg.test(value?.substring(0, 1)) &&
															isCustomize[index]?.type > 3
														) {
															throw new Error('请输入设备')
														}
														return true
													}
												},
												{
													validator: async (_: any, value: string) => {
														const itemList = form
															.getFieldValue(TYPE)
															.filter((i: any, idx: number) => {
																return (
																	i.commodityProductionCode == value && idx != index
																)
															})
														const isRemplicate = itemList.length > 0
														if (value && isRemplicate) {
															throw new Error('生产用编码存在重复')
														}
													}
												},
												{
													validator: async (_: any, value: string) => {
														const tips =
															errObj[
																isCustomize[index]?.commodityProductionCode +
																	isCustomize[index]?.key
															]
														if (value && tips) {
															throw new Error(tips)
														}
													}
												}
											]}
										>
											<SearchCode onSetModel={(res: object) => onSetModel(index, res)} />
                                        </Form.Item>
                                        {isCustomize[index].warningMsg && <Typography.Text type="warning"><ExclamationCircleOutlined style={{color: ''}} />{isCustomize[index].warningMsg}</Typography.Text>}
                                        </>
                                    )
								}}
							</Form.Item>
						)
					},
					{
						title: '型号/名称',
                        dataIndex: 'modelOrName',
                        width: 250,
						render: (_, red, index) => (
							<Form.Item shouldUpdate>
								{({ getFieldValue }) => {
									const list = getFieldValue(TYPE)
									return list[index].modelOrName || '--'
								}}
							</Form.Item>
						)
					},
					{
						title: '商品编码(顶层码)',
						width: 250,
						dataIndex: 'commodityCode',
						render: (_, record, index) => (
							<Form.Item shouldUpdate>
								{({ getFieldValue }) => {
									const isCustomize = getFieldValue(TYPE)
									return (
										<Form.Item shouldUpdate>
											{({ getFieldValue }) => {
												const list = getFieldValue(TYPE)
												return list[index].commodityCode || '--'
											}}
										</Form.Item>
									)
								}}
							</Form.Item>
						)
					},
					{
						title: '单位',
						dataIndex: 'unit',
						render: (_, record, index) => (
							<Form.Item shouldUpdate>
								{({ getFieldValue }) => {
									const isCustomize = getFieldValue(TYPE)
									return (
										<Form.Item shouldUpdate>
											{({ getFieldValue }) => {
												const list = getFieldValue(TYPE)
												return list[index].unit || '--'
											}}
										</Form.Item>
									)
								}}
							</Form.Item>
						)
					},
					{
						title: '数量',
						dataIndex: 'qty',
						render: (_, record, index) => (
							<Form.Item
								name={[index, 'qty']}
								rules={[{ required: true, message: '请输入数量' }]}
								initialValue={_}
							>
								<InputNumber
									min={0.01}
									max={99999.99}
									controls={false}
									precision={2}
									placeholder="请输入"
								/>
							</Form.Item>
						)
					},
					...(record.hasPricingFlag
						? [
								{
									title: '核价申请时间',
									dataIndex: 'pricingApplyTime',
									render: (_: number) => _ ? dayjs(_).format('YYYY-MM-DD HH:mm:ss'): '--'
								},
								{
									title: '核价进度',
									dataIndex: 'pricingTask'
								}
						  ]
						: [])
			  ]
            : [
                {
                    title: '序号',
                    render: (_,record, index) => index+1
                },
					{
						title: '操作',
						render: (_, record, index) => '--'
					},
					{
						title: '类型',
						dataIndex: 'type',
						width: 120,
						render: (_, record, index) => dict.find((i: any) => i.value == _)?.label
					},
					{
						title: '生产用编码',
						width: 250,
						dataIndex: 'commodityProductionCode',
                        render: (_, record, index) => _ ? <div>{_}  {record.warningMsg && <Typography.Text type="warning"><ExclamationCircleOutlined style={{color: ''}} />{record.warningMsg}</Typography.Text>}</div>  : '--'
					},

					{
                        title: '型号/名称',
                        width: 250,
						dataIndex: 'modelOrName'
					},
					{
						title: '商品编码(顶层码)',
						width: 250,
						dataIndex: 'commodityCode',
						render: (_, record, index) => _ || '--'
					},
					{
						title: '单位',
						dataIndex: 'unit',
						render: (_, record, index) => _ || '--'
					},
					{
						title: '数量',
						dataIndex: 'qty'
					},
					...(record.hasPricingFlag
						? [
								{
									title: '核价申请时间',
									dataIndex: 'pricingApplyTime',
									render: (_: number) => _ ? dayjs(_).format('YYYY-MM-DD HH:mm:ss'): '--'
								},
								{
									title: '核价进度',
									dataIndex: 'pricingTask'
								}
						  ]
						: [])
			  ]
	}

	return (
		<Form.List name={TYPE}>
			{(fields, { add, remove }) => {
				const fieldsData: ExpandedDataType[] | undefined =
					type == 'edit'
						? form.getFieldValue(TYPE) || [{ type: 3, key: Math.random() }]
						: form.getFieldValue(TYPE)
				return (
					<>
						<div style={{ width: '1500px' }}>
							<Table
								rowKey={(record: ExpandedDataType) =>
									`${record.key}+${record.modelOrName}+${record.type}+${record.qty}`
								}
                                scroll={{y: 400}} 
								columns={columns({ remove: remove })}
								dataSource={fieldsData}
								pagination={false}
							/>
							{type == 'edit' && (
								<div
									style={{
										display: 'flex',
										alignItems: 'center',
										justifyContent: 'center',
										border: '0.5px dashed #d9d7e4',
										color: '#ecebf0'
									}}
								>
									<Button
										type="link"
										icon={<PlusCircleOutlined />}
										onClick={() =>
											fieldsData && fieldsData?.length > 99
												? message.error('加减物料明细最多100行，新增失败')
												: add({ key: Math.random() })
										}
									>
										添加
									</Button>
									|
									<Button type="link" onClick={() => setShowImportModal(true)}>
										导入
									</Button>
								</div>
							)}
							{showImportModal && (
								<UploadModal
									visible={showImportModal}
									title={'加减物料明细'}
									hasTip={true}
									template={{
										api: getMaterialImportFileTemplate,
										name: '价格咨询-加减物料明细-导入模板'
									}}
									columns={[]}
									uploadConfig={{
										accept: '.xlsx',
										postName: 'file',
										max: 1,
										importFile: uploadMaterialImportFile
									}}
									handleFile={getMaterialImportSuccessData}
									getSuccessData={data => handleImportItems(data)}
									downloadFailedFile={getMaterialFailData}
									onClose={() => setShowImportModal(false)}
								/>
							)}
						</div>
					</>
				)
			}}
		</Form.List>
	)
}
