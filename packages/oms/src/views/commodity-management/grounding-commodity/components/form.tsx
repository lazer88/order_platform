import FormRender, { FormInstance, WidgetProps, Schema } from '@/components/form-render'
import React, { useState, useEffect, useRef, RefObject, useMemo } from '@shared/deps/react'
import {
	Button,
	Col,
	Row,
	Steps,
	Space,
	Radio,
	RadioChangeEvent,
	Select,
	Checkbox,
	Descriptions,
	Input,
	Typography
} from '@shared/deps/antd'
import TitleBar from '@/components/title-bar'
import modules from './create.module.scss'
import { CloseOutlined } from '@ant-design/icons'
import selectSuccess from '@/assets/images/icons/selectSuccess.svg'
import { getDictInfo } from '@/utils/common'
import _ from '@shared/deps/lodash'
import warningIcon from '@/assets/images/icons/warning.png'
import OverLine from '@/components/overLine'
import Drawer from '@/components/drawer'
import { getPropertyByConfigId } from '@/api/commodity-management'
import { STRUCTURE } from '@/utils/dict.handler'
import { cx } from '@shared/deps'

interface props {
	state: State
	formRef: RefObject<FormInstance>
	editState?: any
	selectCheck?: CodeOptionType[]
	setDrawerData?: Function
	setOpenDrawer?: Function
}
interface product {
	label: string
	value: string
	select: boolean
}
interface State {
	id: number | React.Key[]
	type: number // 0新增 1查看 2新增 3批量编辑基础信息 4批量编辑商品组图 5批量编辑全部
	open: boolean
}
interface optionsType {
	name: string
	value: string
}

interface CodeOptionType {
	id: number
	displayName: string
	code: string
	status: number
	isConfig: boolean
}
interface drawerDataType {
	label: string
	options: optionsType[]
}
let dict = await getDictInfo(
	'commodity_shelf_status,commodity_shelf_title_config,commodity_shelf_picture_source',
	false,
	STRUCTURE.OBJECT_MAP
)

const popoverList: product[] = dict.map.commodity_shelf_title_config?.map((i: any) => {
	// 可选
	return {
		...i,
		select: false
	}
})

export default function Index(props: props) {
	const { state, formRef, editState, selectCheck, setDrawerData, setOpenDrawer } = props
	const [popoverLists, setPopoverList] = useState<product[]>([]) // 可选-已选状态
	const [selectPopover, setSelectPopover] = useState<product[]>([]) // 已选-展示
	const [checkboxs, setCheckboxs] = useState<any>([])
	const getRules = [
		{
			validator: (_: any, value: string) => {
				const reg =
					/[^a-z0-9A-Z\u4e00-\u9fa5',.();:=[\]{}<>?!-_，。《》【】（）：；“”、？！‘’=……＿－~@#$^&*|/￥——ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩⅪⅫⅰⅱⅲⅳⅴⅵⅶⅷⅸⅹ\- ]/g
				return !reg.test(value)
			},
			message: '请输入英文、数字、标点符号、特殊符号、罗马数字'
		}
	]
	const SelectBtn = useMemo(() => {
		const activeLength = selectCheck?.filter(i => i.status !== 20)?.length || 0 // 有效生产编码长度
		const ifAllSelect = checkboxs.length >= activeLength // 是否全选

		return (
			<Typography.Link
				onClick={() => {
					const ids = selectCheck?.filter(i => i.status !== 20).map(i => i.id)
					setCheckboxs(ifAllSelect ? [] : ids)
					formRef.current?.setValues({
						checkCode: ifAllSelect ? [] : ids
					})
				}}
			>
				{activeLength > 0 && ifAllSelect ? '取消全选' : '全选'}
			</Typography.Link>
		)
	}, [checkboxs])
	const titleBar = (props: { label: string }) => (
		<TitleBar
			label={
				<span
					// className={state?.type == 2 && props.label == '生产用编码' ? modules.titleBar : ''}
					style={{ margin: '0' }}
				>
					<span style={{ fontWeight: 'bold' }}>{props.label}</span>
					{props.label == '生产用编码' ? (
						<span style={{ color: '#9D9D9D', fontSize: '14px', marginLeft: '8px' }}>
							请勾选上架到商城的生产用编码
						</span>
					) : null}
				</span>
			}
			style={{
				marginBottom: '0px',
				...([1, 2, 6].includes(state?.type) && ['生产用编码', '商品图组'].includes(props.label)
					? { marginTop: '64px' }
					: {})
			}}
			extra={props.label == '生产用编码' ? SelectBtn : <></>}
		/>
	)

	const getTitleBar = (props: { label: string }) => <span style={{ color: '#9D9D9D' }}>{props.label}</span>

	const checkCode = (props: { option: CodeOptionType[] }) => {
		return (
			<div style={{ width: '100%' }}>
				<Checkbox.Group
					style={{ width: '100%' }}
					value={checkboxs}
					onChange={(e: (string | number)[]) => {
						setCheckboxs(e)
						formRef.current?.setValues({
							checkCode: e
						})
					}}
				>
					<Row gutter={[24, 16]}>
						{props?.option?.map((i, index: number) => {
							return (
								<Col
									span={12}
									key={index}
									className={cx(
										modules.showhover,
										checkboxs.includes(i.id) && state?.type === 2 ? modules.showBorder : ''
									)}
								>
									<Checkbox
										className={'ant-input'}
										style={{
											height: '32px',
											lineHeight: '32px',
											padding: '0 0 0 10px',
											backgroundColor:
												i.status == 20 && !checkboxs.includes(i.id) ? '#f5f5f5' : '#ffffff'
										}}
										disabled={i.status == 20 && !checkboxs.includes(i.id)}
										value={i.id}
									>
										<div style={{ display: 'flex' }}>
											<span style={{ width: '220px' }}>{i.code ?? ''}</span>
										</div>
									</Checkbox>
									<a
										className={modules.show}
										style={{ padding: '0 5px' }}
										onClick={e => {
											const fn = async () => {
												if (!i.isConfig) {
													setDrawerData &&
														setDrawerData({ code: i.code ?? '', propertyList: null })
												} else {
													await getPropertyByConfigId(i.id).then(({ data }) => {
														setDrawerData && setDrawerData(data)
													})
												}
												setOpenDrawer && setOpenDrawer(true)
											}
											fn()
										}}
									>
										查看
									</a>
									{state?.type === 2 && i.status == 20 && checkboxs.includes(i.id) && (
										<div className={modules.CheckboxWarning}>
											<div>
												<img src={warningIcon} />
												<span>生产编码已禁用</span>
											</div>
										</div>
									)}
								</Col>
							)
						})}
					</Row>
				</Checkbox.Group>
			</div>
		)
	}
	const getTitleBarError = () => (
		<div style={{ margin: '0' }} className={modules.warning}>
			<div>
				<img src={warningIcon} />
				<span>自动获取：系统更新图片时，将实时同步</span>
			</div>
		</div>
	)
	// 已选参数
	const isTitleConfigValue_w = () => {
		let name = ''
		if ([1, 2].includes(state?.type) && editState) {
			selectPopover?.map(i => {
				name += editState?.commodityDetailList ? editState?.commodityDetailList[i.value] ?? '' : ''
			})
		}
		return (
			<div>
				<Space>
					{selectPopover?.map((i, index) => {
						return (
							<span
								style={
									state?.type === 1
										? { backgroundColor: '#E5E2F2', color: '#333333' }
										: { backgroundColor: '#503fa6' }
								}
								className={modules.popOnClick_on}
								key={index}
							>
								<span style={{ marginRight: '5px' }}>{i.label}</span>
								{state?.type !== 1 ? (
									<CloseOutlined
										onClick={async () => {
											// 删除
											let list = popoverLists.map(item => {
												return {
													...item,
													select: item.value === i.value ? !item.select : item.select
												}
												// item.value === i.value ? { ...i, select: !i.select } : i
											})
											setPopoverList(list)
											setSelectPopover(selectPopover.filter(e => e.value !== i.value))
											formRef.current?.setValues({
												titleConfigValue: selectPopover
													.filter(e => e.value !== i.value)
													.map(o => o.value)
											})
										}}
									/>
								) : null}
							</span>
						)
					})}
				</Space>
				{[1, 2].includes(state?.type) && name ? (
					<span style={{ marginTop: '12px' }} className={modules.popOnClick_look}>
						{name}
					</span>
				) : null}
			</div>
		)
	}
	const titleConfigValue_w = () => (
		<div>
			<Space style={{ width: '630px' }}>
				{popoverLists?.map((i, index) => {
					return (
						<a
							key={index}
							onClick={async () => {
								// 选择
								if (i.select) {
									// 已选
									setSelectPopover(selectPopover.filter(e => e.value !== i.value))
									formRef.current?.setValues({
										titleConfigValue: selectPopover
											.filter(e => e.value !== i.value)
											.map(o => o.value)
									})
								} else {
									setSelectPopover(selectPopover.concat(i))
									formRef.current?.setValues({
										titleConfigValue: selectPopover.concat(i).map(o => o.value)
									})
								}
								// 可选
								let list = popoverLists.map((i, indexs) =>
									index === indexs ? { ...i, select: !i.select } : i
								)
								setPopoverList(list)
							}}
							className={modules.popOnClick}
							style={i.select ? { border: '1px solid #503FA6' } : { border: '1px solid transparent' }}
						>
							{i.label}
							{i.select && <img className={modules.selectImg} src={selectSuccess} />}
						</a>
					)
				})}
				{state?.type == 1 ? null : (
					<div style={{ color: '#9D9D9D' }}>（说明：商品标题将以选中的参数及顺序进行展示）</div>
				)}
			</Space>
			{/* {state?.type == 1 ?
                <div style={{ marginTop: '8px' }}>
                    <span className={modules.popOnClick_look}>{lookSelectList.name}</span>
                </div> : null
            } */}
		</div>
	)
	const titleConfigType_new = ({ value, onChange }: { value: number; onChange: (e: number) => void }) => {
		return (
			<div>
				<Radio.Group
					value={value}
					onChange={(e: RadioChangeEvent) => {
						onChange(e.target.value)
					}}
					options={[
						{ label: '参数配置', value: 1 },
						{ label: '自定义输入', value: 2 }
					]}
				></Radio.Group>
				{value && state?.type !== 1 ? (
					<a
						onClick={() => {
							onChange(0)
							formRef.current?.setValues({
								titleConfigType: undefined,
								titleInputValue: undefined,
								titleConfigValue: undefined
							})
							setSelectPopover([])
							setPopoverList(
								popoverList.map(i => {
									return {
										...i,
										select: false
									}
								})
							)
						}}
					>
						重置
					</a>
				) : null}
			</div>
		)
	}
	const picture_source = ({ value, onChange }: { value: number; onChange: (e: number) => void }) => {
		return (
			<div>
				<Radio.Group
					value={value}
					options={[
						{ label: '自动获取', value: 1 },
						{ label: '自定义上传', value: 2 }
					]}
					onChange={e => onChange(e.target.value)}
				></Radio.Group>
				{value && state?.type !== 1 ? (
					<a
						onClick={() => {
							onChange(0)
							formRef.current?.setValues({
								pictureSource: undefined,
								mainPicture_edit: undefined,
								subPictureList_edit: undefined
							})
						}}
					>
						重置
					</a>
				) : null}
			</div>
		)
	}
	const baseInfo = {
		title_one: {
			type: 'string',
			width: '100%',
			widget: 'titleBar',
			props: {
				label: '基础信息'
			}
		},
		titleConfigType: {
			type: 'number',
			widget: 'titleConfigType_new',
			title: '商品标题',
			// default: '1',
			rules: [
				{
					// 0新增 1/查看 2/编辑
					required: [1, 2, 4, 6].includes(state?.type),
					message: '请选择商品标题'
				}
			]
		},
		isTitleConfigValue: {
			// 已选配置
			type: 'string',
			title: `${state?.type === 1 ? ' ' : '已选'}`,
			hidden: '{{formData.titleConfigType !== 1}}',
			widget: 'isTitleConfigValue_w',
			className: 'valueBlod'
		},
		titleConfigValue: {
			// 可选配置
			type: 'string',
			title: `${state?.type === 1 ? ' ' : '可选'}`,
			hidden: '{{formData.titleConfigType !== 1 || state?.type == 1}}',
			widget: 'titleConfigValue_w',
			className: 'valueBlod',
			rules: [
				{
					validator: (_: any, value: string[]) => {
						let formData = formRef?.current?.getValues()
						return formData.titleConfigType === 1 && value.length > 0
					},
					message: '请选择商品标题'
				}
			]
		},
		titleInputValue: {
			type: 'string',
			title: ' ',
			hidden: '{{formData.titleConfigType !== 2}}',
			placeholder: '请输入商品标题(100字符内)',
			widget: 'textArea',
			rules: [
				getRules[0],
				{
					validator: (_: any, value: string) => {
						let formData = formRef?.current?.getValues()
						return formData.titleConfigType === 2 && value?.length > 0
					},
					message: '请输入商品标题'
				}
			],
			props: {
				maxLength: 100
			}
		},
		description: {
			type: 'string',
			title: '商品描述',
			placeholder: '请输入商品描述(100字符内)',
			widget: 'textArea',
			rules: getRules,
			props: {
				maxLength: 100
			}
		}
	}
	const codePart = {
		title_Two: {
			type: 'string',
			width: '100%',
			hidden: [0].includes(state?.type),
			widget: 'titleBar',
			props: {
				label: '生产用编码'
			}
		},
		checkCode: {
			type: 'string',
			width: '100%',
			title: ' ',
			hidden: [0].includes(state?.type),
			widget: 'checkCode',
			props: {
				option: selectCheck ?? []
			}
		}
	}
	const picPart = {
		title_The: {
			type: 'string',
			width: '100%',
			widget: 'titleBar',
			props: {
				label: '商品图组'
			}
		},
		pictureSource: {
			type: 'number',
			widget: 'picture_source',
			title: '图片来源',
			rules: [1, 2, 5, 6].includes(state?.type)
				? [
						{
							// 1/查看 2/编辑
							required: true,
							validator: () => {
								let formData = formRef?.current?.getValues()
								// return pictureSource === 2 && formData?.mainPicture_edit?.length > 0
								return state?.type === 0 ? true : [1, 2].includes(formData.pictureSource) ? true : false
							},
							message: '请选择图片来源'
						}
				  ]
				: undefined
		},
		title_error: {
			type: 'string',
			widget: 'getTitleBarError',
			hidden: `{{formData.pictureSource !== 1}}`
		},
		mainPicture_show: {
			type: 'array',
			widget: `${state?.type === 1 ? 'uploadBlock' : 'getTitleBar'}`,
			defaultValue: '{{ formData.mainPicture_edit }}',
			required: state?.type === 1 ? false : true,
			title: state?.type === 0 ? '上传主图' : '主图',
			props: {
				upName: '上传图片',
				disabled: true,
				label: '（主图可上传1张，支持png、jpg、svg格式；图片在 10M 以内，建议尺寸为1000*1000）'
			},
			hidden: `{{formData.pictureSource !== 2}}`
		},
		mainPicture_edit: {
			type: 'string',
			title: `{{(formData.mainPicture_edit?.length || 0) + '/1'}}`,
			widget: 'uploadBlock',
			// disabled: type === 0,
			hidden: `{{formData.pictureSource !== 2 || state?.type === 1}}`,
			props: {
				accept: '.png,.jpg,.svg',
				singleMaxSize: 10,
				maxNum: 1,
				upName: '上传图片',
				disabled: state?.type === 1
			},
			rules: [
				{
					validator: (_: any, value: 'string') => {
						return value.length > 0
					},
					message: '请上传主图'
				}
			]
		},
		subPictureList_show: {
			// hidden: key !== '1',
			type: 'string',
			widget: `${state?.type === 1 ? 'uploadBlock' : 'getTitleBar'}`,
			title: state?.type === 0 ? '上传辅图' : '辅图',
			props: {
				upName: '上传图片',
				disabled: true,
				label: '（辅图可上传8张，支持png、jpg、svg格式；图片在 10M 以内，建议尺寸为1000*1000）'
			},
			hidden: `{{formData.pictureSource !== 2}}`
		},
		subPictureList_edit: {
			type: 'string',
			title: `{{(formData.subPictureList_edit?.length || 0) + '/8'}}`,
			widget: 'uploadBlock',
			hidden: `{{formData.pictureSource !== 2 || state?.type === 1}}`,
			props: {
				accept: '.png,.jpg,.svg',
				singleMaxSize: 10,
				maxNum: 8,
				upName: '上传图片'
				// disabled: type === 1 //
			}
		},
		pictureSource_show: {
			type: 'string',
			widget: 'uploadBlock',
			title: '主图',
			props: {
				disabled: true
			},
			hidden: state?.type === 1 ? (formRef.current?.getValues().pictureSource === 1 ? false : true) : true
		},
		pictureSourceA_show: {
			type: 'string',
			widget: 'uploadBlock',
			title: '辅图',
			props: {
				disabled: true
			},
			hidden: state?.type === 1 ? (formRef.current?.getValues().pictureSource === 1 ? false : true) : true
		}
	}
	const formList = {
		type: 'object',
		column: 1,
		labelWidth: 80,
		disabled: state?.type === 1,
		displayType: 'row',
		properties: {
			...([0, 1, 2, 3, 4, 6].includes(state?.type) ? baseInfo : {}),
			...([0, 1, 2, 3].includes(state?.type) ? codePart : {}),
			...([0, 1, 2, 3, 5, 6].includes(state?.type) ? picPart : {})
		}
	}

	useEffect(() => {
		// 切换步骤缓存
		if (editState) {
			let name: string[] = editState.titleConfigValue
			let list: product[] = popoverList?.map((e: any) => {
				return {
					...e,
					select: e.value && name ? name.includes(e.value) : false
				}
			})
			setPopoverList(list)
			formRef.current?.setValues({ ...editState })
			setSelectPopover(list.filter(e => name?.includes(e.value)) ?? [])
		} else {
			setSelectPopover([])
			setPopoverList(popoverList)
		}
	}, [editState])

	useEffect(() => {
		// 查看/编辑
		if (state?.open && !!editState) {
			formRef.current?.resetFields()
			let list: product[] = popoverList?.map((e: product, index) => {
				return {
					...e,
					select: editState?.titleConfigValue ? editState?.titleConfigValue.includes(e.value) : false
				}
			})
			setPopoverList(list)
			let lists: product[] = editState?.titleConfigValue
				? popoverList?.filter((e: product) => editState?.titleConfigValue.includes(e.value))
				: []
			editState?.titleConfigValue?.map((i: string) => {})
			editState.titleConfigValue = lists
			setSelectPopover(lists ?? [])
			formRef.current?.setValues({ ...editState })
			// 已选生产编码
			setCheckboxs(editState?.productionCodeInfos?.map((i: { id: number }) => i.id) ?? [])
		} else {
			setCheckboxs([])
		}
	}, [state, editState])
	return (
		<>
			{[4, 5, 6].includes(state.type) && typeof state.id !== 'number' && (
				<div style={{ textAlign: 'right' }}>
					已选择<span style={{ color: '#503FA6' }}>{state?.id.length}</span>项
				</div>
			)}
			<FormRender
				className={modules.content}
				style={{ width: '100%' }}
				ref={formRef}
				colon={false}
				schema={formList}
				widgets={{
					titleBar,
					getTitleBar,
					checkCode,
					isTitleConfigValue_w,
					titleConfigValue_w,
					titleConfigType_new,
					picture_source,
					getTitleBarError
				}}
			/>
		</>
	)
}
