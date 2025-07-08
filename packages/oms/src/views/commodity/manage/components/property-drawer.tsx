import { useEffect, useState } from '@shared/deps/react'
import { Button, Form, message, Steps, Table } from '@shared/deps/antd'
import { PlusOutlined } from '@ant-design/icons'
import CompDrawer from '@/components/drawer-view'
import TitleBar from '@/components/title-bar'
import MaintainProperty from './maintain-property'
import { useBoolean } from '@shared/deps/ahooks'
import { getPropertyListByCommodityId, setCommodityAttribute } from '@/api/commodity'
import PropertyMiniDrawer from './property-mini-drawer'

interface Props {
	onClose: () => void
	open: boolean
	code: string
}

// 属性
interface Property {
	id: number // 主键
	name: string // 属性名称
	productLine: number // 产品线
	type: number // 属性类型
	itemList: {
		id: number // 主键
		value: string // 属性值
	}[]
}

function to<T, U = Error>(promise: Promise<T>, errorExt?: object): Promise<[U, undefined] | [null, T]> {
	return promise
		.then<[null, T]>((data: T) => [null, data])
		.catch<[U, undefined]>((err: U) => {
			if (errorExt) {
				const parsedError = Object.assign({}, err, errorExt)
				return [parsedError, undefined]
			}
			return [err, undefined]
		})
}

const Index = (props: Props) => {
	const { onClose, open, code } = props
	const [form] = Form.useForm()
	// 表格属性选择数据
	const [selectProperty, setSelectProperty] = useState<Property[]>([])
	
	// 根据商品id获取已选属性
	const _getPropertyListByCommodityId = async () => {
		const [err, res] = await to<{ data: Property[] }>(getPropertyListByCommodityId({ commodityId: Number(code) }))
		if (err) return
		const { data } = res
		setSelectProperty(data)
	}

	// 当前步骤
	const [stepCurrent, setStepCurrent] = useState<number>(0)
	// 保存按钮loading
	const [btnLoading, { setTrue: setBtnLoading, setFalse: offBtnLoading }] = useBoolean(false)
	// 商品属性设置
	const _setCommodityAttribute = async (params: {
		commodityId: number
		conditionList: { displayName: string; id: number; propertyItemIdList: number[] }[]
	}) => {
		setBtnLoading()
		const [err, res] = await to(setCommodityAttribute(params))
		offBtnLoading()
		if (err) return
		if (res) {
			message.success('属性配置成功')
			onClose()
		}
	}
	// 保存按钮回调
	const handleSave = () => {
		console.log('handleSave===>', form.getFieldsValue())
		form.validateFields()
			.then(value => {
				console.log('value', value)
				const conditionList = Object.keys(value).map(key => {
					const id = parseInt(key)
					const obj = value[key]
					const propertyItemIdList = Object.values(obj).filter(value => typeof value === 'number')
					return {
						displayName: obj.displayName,
						propertyItemIdList,
						id
					} as { displayName: string; id: number; propertyItemIdList: number[] }
				})
				console.log('conditionList====>', conditionList)
				const params = {
					commodityId: Number(code),
					conditionList
				}
				_setCommodityAttribute(params)
			})
			.catch(err => {
				console.log('err', err)
			})
	}
	const drawerFooter = [
		[
			{
				label: '取消',
				onClick: onClose,
				type: 'default' as 'default'
			},
			{
				label: '下一步',
				onClick: () => {
					if (selectProperty.length) {
						console.log('selectProperty', selectProperty)
						setStepCurrent(1)
					} else {
						message.error('请先添加属性')
					}
				},
				type: 'primary' as 'primary'
			}
		],
		[
			{
				label: '取消',
				onClick: onClose,
				type: 'default' as 'default'
			},
			{
				label: '上一步',
				onClick: () => setStepCurrent(0),
				type: 'default' as 'default'
			},
			{
				label: '保存',
				onClick: handleSave,
				type: 'primary' as 'primary',
				loading: btnLoading
			}
		]
	]
	// 选项卡内容
	const stepItems = [
		{
			title: '选择属性'
		},
		{
			title: '维护属性'
		}
	]
	// 添加属性弹窗
	const [propertyDrawer, { setTrue: showDrawer, setFalse: hiddenDrawer }] = useBoolean(false)
	useEffect(() => {
		_getPropertyListByCommodityId()
	}, [code])

	// 选择属性
	const renderSelectProperty = () => {
		return (
			<>
				<TitleBar label="已选属性" />
				<Button style={{ marginBottom: '16px' }} type="primary" onClick={showDrawer} icon={<PlusOutlined />}>
					添加
				</Button>
				{selectProperty.length ? (
					selectProperty.map(item => {
						return (
							<div key={item.id}>
								<div
									style={{
										display: 'flex',
										alignItems: 'center',
										justifyContent: 'space-between',
										marginBottom: '10px',
										width: '538px'
									}}
								>
									<div
										style={{
											flex: '1',
											border: '1px solid #d9d7e4',
											borderRadius: '5px',
											padding: '16px'
										}}
									>
										<div
											style={{
												display: 'flex',
												alignItems: 'center',
												justifyContent: 'flex-start'
											}}
										>
											<div style={{ fontSize: '14px', color: '#333' }}>{item.name}</div>
											<Button
												type="link"
												danger
												onClick={() => {
													setSelectProperty(selectProperty.filter(i => i.id !== item.id))
												}}
											>
												删除
											</Button>
										</div>
										<div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
											{item.itemList.map(propertyItem => {
												return (
													<div
														style={{
															padding: '4px 12px',
															fontSize: '14px',
															color: '#333',
															background: '#e5e2f2',
															borderRadius: '2px',
															maxWidth: '506px',
															overflow: 'hidden',
															whiteSpace: 'nowrap',
															textOverflow: 'ellipsis'
														}}
														key={propertyItem.id}
													>
														{propertyItem.value}
													</div>
												)
											})}
										</div>
									</div>
								</div>
							</div>
						)
					})
				) : (
					<></>
				)}
			</>
		)
	}
	
	return (
		<CompDrawer footer={drawerFooter[stepCurrent]} title="属性设置" open={open} onClose={onClose}>
			<Steps items={stepItems} current={stepCurrent} style={{ padding: '0 80px 10px' }} />
			{!stepCurrent && renderSelectProperty()}
			{!!stepCurrent && <MaintainProperty selectProperty={selectProperty} code={code} form={form} />}
			{propertyDrawer && (
				<PropertyMiniDrawer
					code={code}
					open={propertyDrawer}
					selectProperty={selectProperty}
					onSubmit={e => setSelectProperty(e)}
					onClose={() => hiddenDrawer()}
				/>
			)}
		</CompDrawer>
	)
}
export default Index
