import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import React, { useRef, useState } from '@shared/deps/react'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import TitleBar from '@/components/title-bar'
import FormRender, { FormInstance, Schema } from '@/components/form-render'
// import type { FormInstance, Schema } from '@shared/deps/form-render'
import modules from './index.module.scss'
import invest_obj_view from '../components/invest_obj_view'
import product_obj_view from '../components/product_obj_view'
import { Button, Space, message } from '@shared/deps/antd'
import { useSetState } from '@shared/deps/ahooks'
import ScrollBar from 'react-custom-scrollbars'
import { getDictInfo } from '@/utils/common'
import { createAuth, doPutEditAuth, getDeliveryDetail } from '@/api/auth-management'

import AuthModal, { ModalState } from '../../common-components/result-modal'
import reactBus from '@/utils/react-bus'
import OverLine from '@/components/overLine'
import { categoryColumns, channelOutletsColumns, commodityColumns } from '../config'
import { STRUCTURE } from '@/utils/dict.handler'

type DrawerFormState = {
	objectType: { type?: string; typeList?: any[]; userList?: any[] }
	detailType: { type?: string; categoryList?: number[]; productList?: number[] }
}

const dict = await getDictInfo(
	'tool_authorization_delivery_customer_type,tool_authorization_type,tool_delivery_object_type,tool_delivery_detail_type',
	false,
	STRUCTURE.OBJECT_MAP
)

console.log(dict)

export default function index() {
	const navigate: any = useNavigate()
	const [subBtnLoading, setSubBtnLoading] = useState(false)
	const formRef = useRef<FormInstance>(null)
	const { state }: any = useLocation()
	const [modal_obj, setModal_obj] = useSetState<ModalState>({
		title: '删除确认',
		open: false,
		loading: false,
		tips: true,
		contTxt: undefined,
		children: <></>
	})
	const [formData, setFormData] = useSetState<DrawerFormState>({
		objectType: {
			type: '3',
			typeList: [],
			userList: []
		},
		detailType: {
			type: '2',
			categoryList: [],
			productList: []
		}
	})
	const schemaContarct: Schema = {
		type: 'object',
		column: 1,
		labelWidth: 120,
		displayType: 'row',
		properties: {
			title1: {
				width: '100%',
				type: 'html',
				widget: 'titleBar',
				props: {
					label: '投放对象'
				}
			},
			objectType: {
				width: '100%',
				type: 'html',
				title: '选择客户',
				widget: 'invest_obj_view',
				required: true,
				props: {
					customTypeList: dict.map.tool_authorization_delivery_customer_type,
					objectTypeList: dict.map.tool_delivery_object_type
				},
				rules: [
					{
						validator: (_: any, value: DrawerFormState['objectType']) => {
							const { type, typeList, userList } = value
							if (type == '3' && !typeList?.length) {
								throw new Error('请选择客户类型')
							} else if (type == '4' && !userList?.length) {
								throw new Error('请选择客户')
							}
							return true
						}
					}
				]
			},
			title2: {
				width: '100%',
				type: 'html',
				widget: 'titleBar',
				props: {
					label: '商品范围'
				}
			},
			detailType: {
				width: '100%',
				type: 'html',
				title: '选择商品',
				widget: 'product_obj_view',
				required: true,
				props: {
					detailTypeList: dict.map.tool_delivery_detail_type
				},
				rules: [
					{
						validator: (_: any, value: DrawerFormState['detailType']) => {
							const { type, categoryList, productList } = value
							if (type == '2' && !categoryList?.length) {
								throw new Error('请选择商品类目')
							} else if (type == '3' && !productList?.length) {
								throw new Error('请选择商品')
							}
							return true
						}
					}
				]
			}
		}
	}
	const onFormMount = async () => {
		console.log('准备好了', state)
		if (state?.id) {
			try {
				let res: any = await getDeliveryDetail(state.id)
				console.log('res', res)
				if (res.code === '00000') {
					let { data } = res
					let list =
						data.detailType == 2
							? data.categoryDetailVOList.map((v: { path: string }) =>
									v.path.split('/').map(v => Number(v) * 1)
							  )
							: []
					list = list?.map((v: any) => {
						return v[v.length - 1]
					})
					console.log(list)

					let form = {
						objectType: {
							type: data.objectType.toString(),
							typeList: data.objectType == 3 ? data.objectInfoList : [],
							userList: data.objectType == 4 ? data.objectInfoList : []
						},
						detailType: {
							type: data.detailType.toString(),
							categoryList: list,
							productList: data.detailType == 3 ? data.commodityDetailVOList : []
						}
					}
					formRef.current?.setValues(form)

					formRef.current?.setSchemaByPath('detailType', {
						props: {
							categoryList: data.categoryDetailVOList
						}
					})
				}
			} catch (error: any) {
				console.log(error)
				if (error?.response?.data?.code == 'G1443' || error.code == 'G1443') {
					closePage()
				}
			}
		} else {
			formRef.current?.setValues(formData)
		}
	}

	const submit = () => {
		formRef.current?.validateFields().then(async data => {
			console.log(data)
			let { objectType, detailType } = data
			let params: any = {
				type: 2,
				objectType: objectType.type,
				objectIdList:
					objectType.type == 3
						? objectType.typeList.map((v: { objectId: any }) => v?.objectId || v)
						: objectType.userList.map((v: { id: number }) => v.id),
				detailType: detailType.type,
				detailIdList:
					detailType.type == 2
						? detailType.categoryList
						: detailType.productList.map((v: { id: number }) => v.id)
			}
			console.log(params)
			setSubBtnLoading(true)
			if (state?.type == 1) {
				try {
					let res: any = await createAuth(params)
					if (res.code === '00000') {
						if (res.data?.authorizationFailVO?.failureReason || res.data?.deliveryFailVO?.failureReason) {
							setModal_obj({
								open: true,
								title: '新增失败',
								closeButtonProps: { show: false },
								okButtonProps: { value: '确定' },
								onOk: () => setModal_obj({ open: false }),
								width: 800,
								contTxt: {
									title: '新增商品投放',
									txt:
										res.data?.authorizationFailVO?.failureReason ||
										res.data?.deliveryFailVO?.failureReason,
									warn: '新增失败，请检查！',
									list:
										res.data?.deliveryFailVO?.categoryNamePathList?.map((v: string) => ({
											name: v
										})) ||
										res.data?.deliveryFailVO?.commodityVOList ||
										res.data?.deliveryFailVO?.applicationScopeFailList,
									columns: res.data?.deliveryFailVO?.categoryNamePathList
										? categoryColumns
										: res.data?.deliveryFailVO?.commodityVOList
										? commodityColumns
										: channelOutletsColumns
								}
							})
						} else {
							message.success('新增商品投放成功')
							closePage()
						}
					}
				} catch (error) {
					setSubBtnLoading(false)
				}
			} else {
				params.id = state?.id
				try {
					let res: any = await doPutEditAuth(params)
					if (res.data?.authorizationFailVO?.failureReason || res.data?.deliveryFailVO?.failureReason) {
						setModal_obj({
							open: true,
							tips: false,
							title: '编辑保存失败',
							closeButtonProps: { show: false },
							okButtonProps: { value: '确定' },
							onOk: () => setModal_obj({ open: false }),
							width: 800,
							contTxt: {
								title: '编辑商品投放',
								txt:
									res.data?.authorizationFailVO?.failureReason ||
									res.data?.deliveryFailVO?.failureReason,
								warn: '保存失败，请检查！',
								list:
									res.data?.deliveryFailVO?.categoryNamePathList?.map((v: string) => ({ name: v })) ||
									res.data?.deliveryFailVO?.commodityVOList,
								columns: res.data?.deliveryFailVO?.categoryNamePathList
									? categoryColumns
									: commodityColumns
							}
						})
					} else {
						message.success('编辑保存商品投放成功')
						closePage()
					}
				} catch (error: any) {
					console.log(error)
					if (
						['G1453', 'G1460'].includes(error?.response?.data?.code) ||
						['G1453', 'G1460'].includes(error?.code)
					) {
						setModal_obj({
							open: true,
							tips: false,
							title: '编辑保存失败',
							closeButtonProps: { show: false },
							okButtonProps: { value: '确定' },
							onOk: () => setModal_obj({ open: false }),
							width: 360,
							contTxt: {
								title: '编辑商品投放',
								txt: error?.response?.data?.msg || error?.msg,
								warn: '保存失败，请检查！'
							}
						})
					}
					setSubBtnLoading(false)
				}
			}
			setSubBtnLoading(false)
		})
	}
	const closePage = () => {
		reactBus.$emit('closeCurrentPage')
		navigate('/auth-management/launch-management')
	}
	return (
		<div style={{ position: 'relative' }}>
			<ScrollBar autoHide style={{ width: 'calc(100% - 10px)', height: 'calc(100vh - 196px)' }}>
				<FormRender
					ref={formRef}
					className={modules['invest-form']}
					schema={schemaContarct}
					widgets={{ TitleBar, invest_obj_view, product_obj_view }}
					onMount={onFormMount}
				></FormRender>
			</ScrollBar>

			<Space size={16} className={modules['handle-tool']}>
				<Button onClick={closePage}>{state?.type == 3 ? '关闭' : '取消'}</Button>
				{state?.type !== 3 ? (
					<Button type="primary" onClick={submit} loading={subBtnLoading}>
						{state?.type == 1 ? '新增' : '保存'}
					</Button>
				) : (
					<></>
				)}
			</Space>
			<AuthModal
				onCancel={() => {
					setModal_obj({ open: false })
				}}
				closable
				width={360}
				footer={modal_obj.footer}
				{...modal_obj}
			>
				{modal_obj.children}
			</AuthModal>
		</div>
	)
}
