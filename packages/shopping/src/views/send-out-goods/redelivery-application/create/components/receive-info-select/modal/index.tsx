import React, { useEffect, useImperativeHandle, useMemo, useRef } from '@shared/deps/react'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Button, Form, message, Modal, Space, Table, Typography } from '@shared/deps/antd'
import { getCityDifferent, getColumnsHandler, getConsigneeInfo, getEqualStatus, getSameRegionList } from './utils'
import { Columns, FCP, RFP, State } from './interface'
import { DELIVERY_TYPE, INFO_UPDATE_STATUS, STATUS_NAME_MAP, REQUST_ENUM, STATUS } from './config'
import { useSelector } from 'react-redux'
import { StoreState } from '@/store'
import { getStreet } from './address/utils'
import { space } from '@/const'
import Template from '@/components/template'
import _ from '@shared/deps/lodash'

const { SMALL_WAREHOUSE, CONSTRUCTION_SITEADDRESS, SELF_PICKUP } = DELIVERY_TYPE

const Index = React.forwardRef<RFP, Partial<FCP>>((props, ref) => {
	const UNINSTALLATION_STATUS = useRef(true) // 是否卸载
	const { view, dependent } = props
	const { administrativeCode } = useSelector((store: StoreState) => store.counter)
	const [state, setState] = useSetState<Partial<State>>({})
	const [form] = Form.useForm()

	const cityCode = useMemo(() => {
		const { parent, index } = dependent ?? {}
		const [first] = parent?.filter((item, currentIndex) => currentIndex !== index) ?? []
		const { orderConsigneeInfoDTO } = first ?? {}
		const { cityCode } = orderConsigneeInfoDTO ?? {}
		return cityCode
	}, [dependent?.parent])

	const isUpdate = useMemo(() => {
		return state.id !== void 0
	}, [state.id])

	const typeName = useMemo(() => {
		return state.type === SELF_PICKUP ? '自提' : '收货'
	}, [state.type])

	const onCreate = useMemoizedFn(() => {
		const id = Date.now()
		setState({ id, status: STATUS.CREATE, list: [{ id }, ...(state.list ?? [])] })
	})

	const onReset = useMemoizedFn(() => {
		form.resetFields()
		if (state.status === STATUS.CREATE) {
			const list = state.list?.filter(item => item.id !== state.id) ?? []
			setState({ id: void 0, list })
		} else {
			setState({ id: void 0 })
		}
	})

	const columns = useMemo(() => {
		const { status, type, id, submit } = state
		const actions: React.FC<Partial<Columns>> = record => {
			const onEdit = () => {
				const { provinceCode, cityCode, areaCode, townCode, detailedAddress } = record
				const address = {
					codes: [provinceCode, cityCode, areaCode, townCode],
					detailed: detailedAddress
				}
				form.setFieldsValue({ ...record, address })
				setState({ id: record.id, status: STATUS.UPDATE })
			}
			const onSubmit = () => {
				form.validateFields().then(formData => {
					const { whole } = administrativeCode ?? {}
					const { isDefault, consigneeName, consigneePhoneNumber, address, ...rest } = formData
					const { codes, detailed } = address ?? []
					const [provinceCode, cityCode, areaCode, townCode] = codes ?? []
					getStreet(areaCode).then(street => {
						const params = {
							...rest,
							isDefault: isDefault ? 1 : 0,
							name: consigneeName,
							mobilePhone: consigneePhoneNumber,
							id: status === STATUS.UPDATE ? id : void 0,
							provinceCode,
							provinceName: whole?.[provinceCode],
							cityCode,
							cityName: whole?.[cityCode],
							downtownCode: areaCode,
							downtownName: whole?.[areaCode],
							townCode,
							townName: street?.find(item => item.value === townCode)?.label,
							detailAddress: detailed
						}
						if (getEqualStatus(formData, record, whole, street)) {
							const text = typeName + '人信息未发生变更、将不会提交修改'
							message.warning(text)
							onReset()
						} else if (status && type && type !== SMALL_WAREHOUSE) {
							setState({ submit: true })
							REQUST_ENUM[status][type](params)
								.then(() => {
									const text = STATUS_NAME_MAP[status] + typeName + '人信息成功'
									message.success(text)
									modalInit(type)
									onReset()
								})
								.finally(() => {
									setState({ submit: false })
								})
						}
					})
				})
			}
			const fillers = (
				<Typography.Link disabled={isUpdate} onClick={onEdit}>
					编辑
				</Typography.Link>
			)
			return (
				<Template open={record.id === id} fillers={fillers}>
					<Space>
						<Typography.Link disabled={submit} onClick={onSubmit}>
							保存
						</Typography.Link>
						<Typography.Link onClick={onReset}>取消</Typography.Link>
					</Space>
				</Template>
			)
		}
		return getColumnsHandler({ type, id, view, actions })
	}, [state.type, state.id, view])

	const onSelectedRowKeysChange = useMemoizedFn(() => {
		const { value } = dependent ?? {}
		const { id } = value ?? {}
		const selectedRowKeys = id ? [id] : []
		setState({ selectedRowKeys })
	})

	const onCancel = (e: React.MouseEvent<HTMLButtonElement>) => {
		onReset()
		props.onCancel?.(e)
	}

	const onSelect = useMemoizedFn((selectedRowKeys: React.Key[]) => {
		setState({ selectedRowKeys })
	})

	const onOk = useMemoizedFn((e: React.MouseEvent<HTMLButtonElement>) => {
		const { selectedRowKeys, list } = state
		const [value] = list?.filter(item => selectedRowKeys?.map(String).includes(item.id + '')) ?? []
		if (value) {
			const { parent, deliveryType, multiplePlacesUnload = 0, index } = dependent ?? {}
			const params = {
				...value,
				deliveryType
			}
			const { sameCityCodes } = state
			const config = {
				deliveryType,
				multiplePlacesUnload,
				cityCodes: [cityCode, params.cityCode],
				sameCityCodes
			}
			// 多地址时需要校验城市是否一致
			if (getCityDifferent(config)) {
				message.error('请选择相同城市的收货人信息')
			} else if (
				parent?.some(
					(item, currentIndex) => currentIndex !== index && _.isEqual(params, item?.orderConsigneeInfoDTO)
				)
			) {
				const index = parent.findIndex(item => _.isEqual(params, item?.orderConsigneeInfoDTO))
				message.error(`收货人信息与 <改发明细-${index + 1}> 相同、请选择其他收货人信息`)
			} else {
				props.onUpdate?.(params)
				props.onCancel?.(e)
			}
		} else {
			message.error(`请选择${state.type === SELF_PICKUP ? '自提' : '收货'}人信息`)
		}
	})

	const modalInit = (type: DELIVERY_TYPE) => {
		return new Promise<Partial<Columns> | undefined>(resolve => {
			setState({ type, loading: true })
			Promise.all([getSameRegionList(type), getConsigneeInfo(type)])
				.then(([sameCityCodes, list]) => {
					// 组件销毁后不再执行
					if (UNINSTALLATION_STATUS.current) {
						const { value, deliveryType } = props.dependent ?? {}
						const current = list.find(item => item.isDefault || item.id === value?.id)
						const params = {
							...current,
							deliveryType
						}
						props.onUpdate?.(params, INFO_UPDATE_STATUS.INIT)
						setState({ list, sameCityCodes })
						resolve(params)
					}
				})
				.finally(() => {
					setState({ loading: false })
				})
		})
	}

	const init = () => {
		return () => {
			UNINSTALLATION_STATUS.current = false
		}
	}

	useImperativeHandle(ref, () => ({
		init: modalInit
	}))

	useEffect(onSelectedRowKeysChange, [dependent?.value])

	useEffect(init, [])

	return (
		<Modal
			width={1200}
			{...props}
			centered
			okButtonProps={{ disabled: isUpdate || state.loading }}
			onCancel={onCancel}
			onOk={onOk}
		>
			<Space direction="vertical" size={space.size} style={{ width: '100%' }}>
				<Template open={state.type && [CONSTRUCTION_SITEADDRESS, SELF_PICKUP].includes(state.type)}>
					<Button type="primary" disabled={isUpdate} onClick={onCreate}>
						{STATUS_NAME_MAP[STATUS.CREATE]}
						{typeName}
						人信息
					</Button>
				</Template>
				<Form form={form}>
					<Table
						rowKey={'id'}
						loading={state.loading}
						rowSelection={{
							type: 'radio',
							selectedRowKeys: state.selectedRowKeys,
							getCheckboxProps() {
								return { disabled: isUpdate }
							},
							onChange: onSelect
						}}
						columns={columns}
						dataSource={state.list}
						pagination={false}
						scroll={{ y: window.innerHeight - 260 }}
					/>
				</Form>
			</Space>
		</Modal>
	)
})

export type { RFP }

export default Index
