import { Button, Cascader, Col, Descriptions, Form, FormInstance, Input, message, Popover, Radio, Row, Table, Tag, } from '@shared/deps/antd'
import modules from './index.module.scss'
import { cx } from '@shared/deps'
import { numberToZhDict } from '@/views/consult/consult-order/delivery/create/util'
import TitleBar from '@/components/title-bar'
import InlineUpload from '@/components/form-render/widgets/inline-upload'
import { fileAccept, fileAcceptWord } from '@shared/src/views/consult-technology/product-selection/config'
import { TechnologyItemDTO } from '../../../interface'
import { useEffect, useState } from '@shared/deps/react'
import { useMemoizedFn } from '@shared/deps/ahooks'
import useCategoryOptions from '@/views/consult/consult-order/delivery/order-delivery/hooks'
import { ICategoryListItem } from '@shared/src/views/consult/consult-order/futures/interface'
import { useBoolean } from '@/hooks'
import ChooseModal from '@/components/choose-modal'
import productRange from '@/views/consult/consult-technology/components/product-range'
import { buildCascaderPath, technologyChooseColumn, technologySearchSchema } from './config'
import { pageListWithPricing } from '@/api/consult/technical'
import { pricingRepliesColumns } from '@/views/consult/consult-technology/product-selection/see/config'
import { dict } from '../../../config'
import { DownloadOutlined } from '@ant-design/icons'
import { consultTechnologyReplyPricingPageByItemId, sparePartsMaterialTemplateUrl } from '@/api/consult/commercial-tool'
import dayjs from '@shared/deps/dayjs'
import { downloadFileFromUrl } from '@/utils/common'

interface IProps {
	technologyItemDTOS?: TechnologyItemDTO[]
	cardForm: FormInstance<any>
	consultTechnologyId?: number | string
	isReConsult?: boolean
	isRejected?: boolean
	type?: string
	projectId?: number
}

export default function Index(props: IProps) {
	const { cardForm, technologyItemDTOS, projectId } = props
	const [cateOptions] = useCategoryOptions<ICategoryListItem>({
		filterCategory: item => {
			if (!props?.type) return false;
			const type = String(props.type);
			if (type === '8') return item.name === '工程辅材';
			if (type === '9') return item.name === '专用工具';
			if (type === '10') return item.name === '备品备件'
			return false;
		}
	})
	const [open, modal] = useBoolean(false)
	const [seriesName, setSeriesName] = useState<{ label: string; value: number }>()
	const [currentName, setCurrentName] = useState<string | number>();
	const [pricingInfoMap, setPricingInfoMap] = useState<Record<string | number, any>>({});

	const findLastNodeAndBuildResult = (data: ICategoryListItem[]) => {
		const findDeepestNode = (node: ICategoryListItem, path: string[] = []) => {
			const currentPath = [...path, node?.name]
			if (!node?.children || node?.children?.length === 0) {
				return { node, path: currentPath }
			}
			return findDeepestNode(node?.children[0], currentPath)
		}
		const { node: lastNode, path } = findDeepestNode(data[0])
		return { label: path.join('/'), value: lastNode?.id }
	}

	const parseFileList = (fileStr: string | null | undefined) => {
		if (!fileStr) return null
		const list = JSON.parse(fileStr)
		list.forEach((i: any) => {
			i.name = i.fileName
			i.src = i.fileUrl
		})
		return list
	}

	const labelStyle = {
		label: { justifyContent: 'right', width: 130 }
	}

	const [downLoading, setDownLoading] = useState(false)

	const getTemplate = useMemoizedFn(() => {
		setDownLoading(true)
		sparePartsMaterialTemplateUrl().then(({ data }) => {
			const fileName = `咨询物料清单模板-${dayjs().format('YYYY-MM-DD')}.xlsx`
			downloadFileFromUrl(data, fileName)
			setDownLoading(false)
		})
	})

	const FormInlineUploadAdapter = (props: any) => {
		const form = Form.useFormInstance()
		const setValueByPath = (path: string | string[], value: any) => {
			form.setFieldValue(path, value)
			if (value) form.setFields([{ name: path, errors: [] }])
		}
		const getFieldError = (path: string | string[]) => form.getFieldError(path)

		return (
			<div>
				<div style={{ display: 'flex' }}>
					<InlineUpload
						addons={{ dataPath: props.dataPath, setValueByPath, getFieldError }}
						isTiled={true}
						{...props}
					/>
					{props?.showDownload && (
						<Button ghost type="primary" style={{ marginLeft: 4 }} onClick={getTemplate} loading={downLoading}>
							<DownloadOutlined /> 下载模板
						</Button>
					)}
				</div>
				{!props?.showDownload && (
					<div style={{ color: '#9d9d9d', fontSize: '12px', whiteSpace: 'nowrap', marginTop: '6px' }}>
						可上传参数表或者技术相关资料，文件格式为{fileAcceptWord}
					</div>
				)}
			</div>
		)
	}

	const setPricingInfo = useMemoizedFn((id: number | string, currentName: string | number) => {
		consultTechnologyReplyPricingPageByItemId({ consultTechnologyId: id }).then(({ data }) => {
			cardForm.setFieldValue(['consultInfo', currentName, 'pricingInfo'], data);
			setPricingInfoMap(prev => ({ ...prev, [currentName]: data }));
			const type3Item = data.find((item: { type: number }) => item.type === 3);
			if (type3Item?.code) {
				cardForm.setFieldValue(['consultInfo', currentName, 'equipmentModelMaterialCode'], type3Item.code);
			}
		})
	})

	const getTechnologyList = useMemoizedFn(() => {
		if (!technologyItemDTOS?.length) return
		const consultInfo = technologyItemDTOS.map(item => ({
			technologyItemId: item?.id,
			selfPickupFile: parseFileList(item?.file),
			technologyRequirement: item?.technologyRequirement,
			isSpecifiedManufacturer: item?.isSpecifiedManufacturer,
			specifiedManufacturer: item?.specifiedManufacturer,
			category: props?.type !== '10'
				? { value: item?.categoryId, label: item?.categoryName }
				: buildCascaderPath(item?.categoryId || seriesName?.value || 0, cateOptions),
			equipmentModel: item?.equipmentModel,
			equipmentModelMaterialCode: item?.equipmentModelMaterialCode,
			referConsultTechnologyId: item?.referConsultTechnologyId,
			consultMaterialList: parseFileList(item?.consultMaterialList)
		}))
		cardForm.setFieldsValue({ consultInfo })
		technologyItemDTOS.forEach((item, index) => {
			if (item?.referConsultTechnologyId) {
				setPricingInfo(item.referConsultTechnologyId, index)
			}
		})
	})

	const handleSelectModalGoods = useMemoizedFn(values => {
		if (!values?.model) {
			message.error('无设备型号，请重新选择')
			return
		}
		if (currentName !== undefined) {
			setPricingInfo(values.consultId, currentName)
			cardForm.setFieldValue(['consultInfo', currentName, 'referConsultTechnologyId'], values.consultId);
			cardForm.setFieldValue(['consultInfo', currentName, 'equipmentModel'], values.model);
		}
	})

	const handleOpenModal = (name: number) => {
		if (!projectId) {
			message.error('请先选择项目！')
			return
		}
		setCurrentName(name);
		modal.on()
	}

	useEffect(() => {
		const category = cateOptions && findLastNodeAndBuildResult((cateOptions as ICategoryListItem[]) ?? [])
		setSeriesName(category)
	}, [cateOptions])

	useEffect(() => {
		if (technologyItemDTOS) {
			technologyItemDTOS && cateOptions && getTechnologyList()
		} else {
			if (seriesName) {
				const consultInfo = [
					{
						category: buildCascaderPath(seriesName?.value || 0, cateOptions)
					}
				]
				cardForm.setFieldsValue({ consultInfo })
			}

		}
	}, [technologyItemDTOS, cateOptions, seriesName])

	return (
		<div>
			<Form autoComplete="off" form={cardForm} colon={false} initialValues={{ consultInfo: [{}] }}>
				<Form.List name="consultInfo">
					{(fields, { add, remove }) => (
						<>
							{fields.map(({ key, name, ...restField }, index) => (
								<div className={modules['card']} key={key}>
									<div className={cx(modules['form-list-item-title'], { [modules['form-list-item-title-even']]: index % 2 === 1 })}>
										咨询卡片{numberToZhDict(index + 1)}
									</div>
									<div style={{ padding: '16px' }}>
										<TitleBar label={'产品信息'} />
										{props?.type !== '10' && cardForm.setFieldValue(['consultInfo', name, 'category'], seriesName)}
										<Row>
											<Col span={8}>
												<Form.Item
													{...restField}
													name={[name, 'category']}
													label={<div style={{ color: props?.type === '10' ? '#333333' : '#9d9d9d', fontWeight: props?.type === '10' ? 'normal' : 'bold' }}>产品系列{props?.type === '10' ? '' : ':'}</div>}
													labelCol={{ className: 'custom-label-width' }}
												>
													{props?.type === '10' ? (
														<Cascader
															style={{ width: '280px' }}
															showSearch
															fieldNames={{ label: 'name', value: 'id' }}
															options={(cateOptions as ICategoryListItem[] ?? [])
																.filter((item: any) => item?.name === '备品备件')
																.map((item: any) => ({
																	...item,
																	// disabled: true,
																	children: item?.children?.map((child: any) => ({
																		...child,
																		disabled: child.name !== '备品备件'
																	}))
																}))}
															placeholder='请选择'
														/>
													) : <div>{seriesName?.label}</div>}
												</Form.Item>
											</Col>
											{props?.type === '10' && (
												<>
													<Col span={8}>
														<Form.Item
															shouldUpdate
															{...restField}
															name={[name, 'equipmentModel']}
															label={<div style={{ fontWeight: 'normal' }}>设备型号</div>}
															labelCol={{ className: 'custom-label-width' }}
														>
															{cardForm.getFieldValue(['consultInfo', name, 'equipmentModel']) ? (
																<div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
																	<Popover content={cardForm.getFieldValue(['consultInfo', name, 'equipmentModel'])}>
																		<Tag
																			bordered={false}
																			style={{ marginInlineEnd: 4, backgroundColor: '#edecf6', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
																			closable
																			onClose={() => cardForm.setFieldValue(['consultInfo', name, 'equipmentModel'], undefined)}>
																			{cardForm.getFieldValue(['consultInfo', name, 'equipmentModel'])}
																		</Tag>
																	</Popover>
																	<Button type="link" onClick={() => handleOpenModal(name)}>关联设备型号</Button>
																</div>
															) : (
																<Button type="link" onClick={() => handleOpenModal(name)}>关联设备型号</Button>
															)}
														</Form.Item>
													</Col>
													<Col span={8}>
														<Form.Item
															{...restField}
															name={[name, 'equipmentModelMaterialCode']}
															label={<div style={{ fontWeight: 'normal' }}>设备型号物料编码</div>}
															labelCol={{ className: 'custom-label-width' }}
														>
															<Input maxLength={100} />
														</Form.Item>
													</Col>
												</>
											)}
										</Row>
										{props?.type === '10' && (
											<Row>
												<Col span={24}>
													<Form.Item
														shouldUpdate
														{...restField}
														name={[name, 'pricingInfo']}
														label={<div style={{ color: '#333333', fontWeight: 'normal' }}>核价物料清单</div>}
														labelCol={{ className: 'custom-label-width' }}
													>
														{pricingInfoMap[name]?.length > 0 ? (
															<Table
																style={{ maxWidth: 'calc(100% - 140px)', maxHeight: '200px' }}
																columns={pricingRepliesColumns(dict)}
																rowKey={(record: any) => record.id}
																dataSource={pricingInfoMap[name]}
																pagination={false}
															/>
														) : <div>暂无核价物料清单</div>}
													</Form.Item>
												</Col>
											</Row>
										)}
										<TitleBar label={'咨询内容'} style={{ marginTop: '32px' }} />
										<Descriptions column={1} colon={false}>
											{props?.type === '10' && (
												<Descriptions.Item styles={labelStyle} label={<span style={{ color: '#333333',paddingTop:'4px' }}><span style={{ color: '#ff4d4f', marginRight: '4px' }}>*</span>咨询物料清单</span>}>
													<Form.Item style={{ width: '390px' }} name={[name, 'consultMaterialList']} rules={[{ required: true, message: '请上传咨询物料清单' }]}>
														<FormInlineUploadAdapter
															showDownload
															accept={fileAccept}
															singleMaxSize={50}
															dataPath={['consultInfo', name, 'consultMaterialList']}
															maxNum={10}
															multiple
															upName={'上传附件'}
															singleDocumentMaxSize={50}
															allMaxSize={500}
														/>
													</Form.Item>
												</Descriptions.Item>
											)}
											<Descriptions.Item
												styles={labelStyle}
												label={
													<span style={{ color: '#333333' }}>
														<span style={{ color: '#ff4d4f', marginRight: '4px' }}>*</span>技术要求
													</span>
												}
											>
												<Form.Item
													style={{ width: '100%' }}
													name={[name, 'technologyRequirement']}
													rules={[{ required: true, max: 1000, message: '请输入技术要求' }]}
												>
													<Input.TextArea rows={4} maxLength={1000} />
												</Form.Item>
											</Descriptions.Item>
											<Descriptions.Item styles={labelStyle} label={<span style={{ color: '#333333',paddingTop:'4px' }}>附件</span>}>
												<Form.Item style={{ width: '280px' }} name={[name, 'selfPickupFile']}>
													<FormInlineUploadAdapter
														accept={fileAccept}
														singleMaxSize={50}
														dataPath={['consultInfo', name, 'selfPickupFile']}
														maxNum={10}
														multiple
														upName={'上传附件'}
														singleDocumentMaxSize={50}
														allMaxSize={500}
													/>
												</Form.Item>
											</Descriptions.Item>
											<Descriptions.Item
												styles={{ label: { justifyContent: 'right', width: 130, marginTop: 4 } }}
												label={
													<span style={{ color: '#333333' }}>
														<span style={{ color: '#ff4d4f', marginRight: '4px' }}>*</span>指定厂家
													</span>
												}
											>
												<Form.Item style={{ width: '260px' }} name={[name, 'isSpecifiedManufacturer']} rules={[{ required: true, message: '请选择' }]}>
													<Radio.Group
														options={[
															{ value: 0, label: '不指定厂家' },
															{ value: 1, label: '指定厂家' }
														]}
														onChange={e => cardForm.setFieldValue(['consultInfo', name, 'isSpecifiedManufacturer'], e.target.value)}
													/>
												</Form.Item>
												<Form.Item noStyle dependencies={[['consultInfo', name, 'isSpecifiedManufacturer']]}>
													{() => {
														const hiddenInput = cardForm.getFieldValue(['consultInfo', name, 'isSpecifiedManufacturer'])
														if (hiddenInput === 1) {
															return (
																<Form.Item name={[name, 'specifiedManufacturer']} style={{ width: '100%' }} rules={[{ required: true, message: '请输入' }]}>
																	<Input />
																</Form.Item>
															)
														}
														return null
													}}
												</Form.Item>
											</Descriptions.Item>
										</Descriptions>
										<div style={{ display: 'flex', justifyContent: 'center', marginTop: 16 }}>
											{!cardForm.getFieldValue(['consultInfo', name, 'commercialToolItemId']) && (
												<Button
													onClick={() => {
														if (fields.length === 1) {
															message.error('删除失败，至少需要一个咨询卡片')
														} else {
															remove(name)
															setPricingInfoMap(prev => {
																const newMap = { ...prev }
																delete newMap[name]
																return newMap
															})
														}
													}}
													danger
													style={{ marginRight: 16 }}
												>
													删除
												</Button>
											)}
											<Button onClick={() => add()} type="primary">
												新增
											</Button>
										</div>
									</div>
								</div>
							))}
						</>
					)}
				</Form.List>
			</Form>

			<ChooseModal
				searchObj={{ projectId }}
				keyName="id"
				visible={open}
				onClose={() => modal.off()}
				onSubmit={handleSelectModalGoods}
				title="选择产品选型咨询单"
				type="radio"
				showReset
				schemaList={technologySearchSchema}
				columns={technologyChooseColumn}
				getList={pageListWithPricing}
				cancelButtonProps={{ type: 'primary', ghost: true }}
				widgets={{ productRange }}
			/>
		</div>
	)
}
