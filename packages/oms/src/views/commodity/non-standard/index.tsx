import React, { useEffect, useRef, useState } from '@shared/deps/react'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { useMemoizedFn, useMount } from '@shared/deps/ahooks'
import { useBoolean } from '@/hooks'
import { useNavigate } from 'react-router-dom'
import { PlusOutlined } from '@/assets/images/icons'
import { message, Space, Typography } from '@shared/deps/antd'
import { getCategoryTree } from '@/api/commodity'
import type { ColumnsType } from '@shared/deps/antd'
import { getDictInfo, showStringByLength } from '@/utils/common'
import CompConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import AuthWrapper from '@/components/auth-wrapper'
import { CounterState } from '@/store'
import { useSelector } from 'react-redux'
import dayjs from '@shared/deps/dayjs'
import ResultModal, { IProps } from '@/components/result-modal'
import { colorConf, formInputList } from './config'
import {
	deleteNonStandard,
	getNonStandardPage,
	handleDisable,
	handleEnable,
	handleSubmit
} from '@/api/commodity/non-standard'
import TabRender, { TableRefProps } from '@/components/table-render'
interface Param {
	statusList?: number[]
	time?: string
	categoryIdList?: {}[]
	updatedTimeTo?: string
	updatedTimeFrom?: string
	page: number
	size: number
}

interface Item {
	categoryPathNameList: string
	id: number
	status: number
	statusActionList: string[]
	createdByName?: string
	updatedName?: string
	updatedTime?: number
}

interface Result {
	total: number
	list: Item[]
}

const dict = await getDictInfo('commodity_nonstandard_point_status', false, void 0)
export default () => {
	const navigate = useNavigate()
	const { user } = useSelector((store: { counter: CounterState }) => store.counter)
	const tableForm = useRef<TableRefProps>(null)
	const [modalData, setModalData] = useState<Omit<ConfirmProps, 'visible'>>({
		title: '',
		description: '',
		onCancel: () => {}
	})
	const [cateOptions, setCateOptions] = useState<null | any[]>(null)
	const [resultData, setResultData] = useState<Omit<IProps, 'visible' | 'onOk'>>({
		tableColumns: []
	})
	const [showResult, setShowResult] = useState(false)
	const [confirmModalVisible, confirmModal] = useBoolean()

	const onRequest = useMemoizedFn(async params => {
		return new Promise<{ records: Partial<any>[]; total: number }>((resolve, reject) => {
			const formData = { ...params }
			if (formData?.time && formData.time[0]) {
				formData.updatedTimeFrom = dayjs(formData.time[0]).format('YYYY-MM-DD') + ' 00:00:00'
				formData.updatedTimeTo = dayjs(formData.time[1]).format('YYYY-MM-DD') + ' 23:59:59'
				delete formData.time
			}
			if (formData?.categoryIdList && formData?.categoryIdList.length > 0) {
				formData.categoryIdList = formData.categoryIdList?.map((i: any) => {
					return i[i.length - 1]
				})
			}
			getNonStandardPage(formData)
				.then(res => {
					resolve(res.data)
				})
				.catch(reject)
		})
	})
	const typeConf = {
		view: {
			title: '查看',
			per: '/commodity/non-standard/detail',
			func: (id: number) => navigate(toAdminPath('/commodity/non-standard/detail'), { state: { id: id } })
		},
		edit: {
			title: '编辑',
			per: '/commodity/non-standard/edit',
			func: (id: number) => navigate(toAdminPath('/commodity/non-standard/edit'), { state: { id: id } })
		},
		delete: {
			title: '删除',
			per: '/commodity/non-standard/delete',
			func: (id: number) => showConfirmModal(id, 'delete')
		},
		justify: {
			title: '调整',
			per: '/commodity/non-standard/justify',
			func: (id: number) => navigate(toAdminPath('/commodity/non-standard/justify'), { state: { id: id } })
		},
		submit: {
			title: '提交',
			per: '/commodity/non-standard/submit',
			func: (id: number) => showConfirmModal(id, 'submit')
		},
		start: {
			title: '启用',
			per: '/commodity/non-standard/change-status',
			func: (id: number) => showConfirmModal(id, 'start')
		},
		disable: {
			title: '禁用',
			per: '/commodity/non-standard/change-status',
			func: (id: number) => showConfirmModal(id, 'disable')
		}
	}
	const showConfirmModal = (id: React.Key, type: string) => {
		const modalOption: { [key: string]: Omit<ConfirmProps, 'visible'> } = {
			start: {
				title: '启用确认',
				onCancel: () => confirmModal.off(),
				description: '启用商品',
				warningMsg: <>启用后，对应类目商品即可选择非标点进行定制。</>,
				footer: [
					{
						key: 'back',
						onClick: () => confirmModal.off(),
						ghost: true,
						type: 'primary',
						btnText: '取消'
					},
					{
						key: 'submit',
						type: 'primary',
						showLoading: true,
						onClick: () => handleItem(id, 1),
						btnText: '启用'
					}
				]
			},
			disable: {
				title: '禁用确认',
				description: '禁用商品',
				onCancel: () => confirmModal.off(),
				content: <>禁用后，对应类目商品将无法选择非标点。</>,
				warningMsg: '请确认，是否继续禁用',
				footer: [
					{
						key: 'back',
						ghost: true,
						type: 'primary',
						onClick: () => confirmModal.off(),
						btnText: '取消'
					},
					{
						key: 'submit',
						ghost: true,
						danger: true,
						showLoading: true,
						onClick: () => handleItem(id, 2),
						btnText: '禁用'
					}
				]
			},
			submit: {
				title: '提交确认',
				onCancel: () => confirmModal.off(),
				description: '提交非标点',
				content: <>提交后不可修改</>,
				warningMsg: '请确认，是否继续提交？',
				footer: [
					{
						key: 'back',
						onClick: () => confirmModal.off(),
						ghost: true,
						type: 'primary',
						btnText: '取消'
					},
					{
						key: 'submit',
						type: 'primary',
						showLoading: true,
						onClick: () => updateSubmit(id),
						btnText: '提交'
					}
				]
			},
			delete: {
				title: '删除确认',
				description: '删除商品',
				onCancel: () => confirmModal.off(),
				content: <>删除后，数据不可恢复。</>,
				warningMsg: '请确认，是否继续删除',
				footer: [
					{
						key: 'back',
						ghost: true,
						type: 'primary',
						onClick: () => confirmModal.off(),
						btnText: '取消'
					},
					{
						key: 'submit',
						ghost: true,
						danger: true,
						showLoading: true,
						onClick: () => handleItem(id, 3),
						btnText: '删除'
					}
				]
			}
		}
		setModalData(modalOption[type])
		confirmModal.on()
	}
	const columns: ColumnsType<Item> = [
		{
			title: '序号',
			dataIndex: 'id',
			align: 'center',
			width: 60,
			render: (_: any, record: Item, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			dataIndex: 'id',
			className: 'ignore-drag',
			width: 200,
			render: (_: any, record: Item) => (
				<Space>
					{user.customerType == 1 &&
						record.statusActionList.map(o => (
							<AuthWrapper
								key={o}
								permissionId={Object.values(typeConf).find(i => i.title == o)?.per || ''}
							>
								<Typography.Link
									key={o}
									{...(o == '删除' ? { type: 'danger' } : {})}
									onClick={() =>
										Object.values(typeConf)
											.find(i => i.title == o)
											?.func(record.id)
									}
								>
									{Object.values(typeConf).find(i => i.title == o)?.title}
								</Typography.Link>
							</AuthWrapper>
						))}
				</Space>
			)
		},
		{
			title: '状态',
			dataIndex: 'status',
			width: 80,
			render: (_: any, record: Item) => {
				const label = dict?.find((i: { value: string | number }) => i.value == record.status)?.label
				return (
					<b
						style={{
							color: colorConf.get(label)
						}}
					>
						{label}
					</b>
				)
			}
		},
		{
			title: '类目',
			dataIndex: 'categoryPathNameList',
			render: (text: string, record: any) => showStringByLength(record.categoryPathNameList.join('，'), 30)
		},
		{
			title: '自定义',
			dataIndex: 'isUserCustomization',
			render: (text: number) => <>{text ? '允许' : '不允许'}</>
		},
		{
			title: '创建人',
			dataIndex: 'createdByName',
			render: (text: string, record: any) => showStringByLength(text, 5)
		},
		{
			title: '更新人',
			dataIndex: 'updatedByName',
			render: (text: string, record: any) => showStringByLength(text, 5)
		},
		{
			title: '更新时间',
			render: (_: any, record: Item) => (
				<>{record.updatedTime ? dayjs(record.updatedTime).format('YYYY-MM-DD HH:mm:ss') : '-'}</>
			),
			sorter: (a: any, b: any) => {
				let aTime = new Date(a.updatedTime).getTime()
				let bTime = new Date(b.updatedTime).getTime()
				return aTime - bTime
			}
		}
	]
	const handleItem = (id: React.Key, type: number) => {
		return new Promise<void>((resolve, reject) => {
		const typeConf: { [key: number]: { func: Function; title: string } } = {
			1: {
				title: '启用',
				func: handleEnable
			},
			2: {
				title: '禁用',
				func: handleDisable
			},
			3: {
				title: '删除',
				func: deleteNonStandard
			}
		}
		typeConf[type]
			.func(id)
			.then((res: any) => {
				confirmModal.off()
				if (res.code == '00000') {
					message.success(`已成功${typeConf[type].title}商品`)
					tableForm.current?.tableInit()
				} else {
					if (res.popupType == 2) {
						setModalData({
							title: `${typeConf[type].title}失败`,
							onCancel: () => confirmModal.off(),
							description: `${typeConf[type].title}非标品`,
							content: res.msg,
							warningMsg: `${typeConf[type].title}失败，请检查！`,
							footer: [
								{
									key: 'submit',
									type: 'primary',
									onClick: () => () => confirmModal.off(),
									btnText: '确定'
								}
							]
						})
						confirmModal.on()
					} else {
						message.error(`${res.msg}`)
					}
				}
				resolve()
			})
			.catch((res: any) => {
				setModalData({
					title: `${typeConf[type].title}失败`,
					onCancel: () => confirmModal.off(),
					description: `${typeConf[type].title}非标品信息`,
					content: res.msg,
					warningMsg: `${typeConf[type].title}失败，请检查！`,
					footer: [
						{
							key: 'submit',
							type: 'primary',
							onClick: () => confirmModal.off(),
							btnText: '确定'
						}
					]
				})
				confirmModal.on()
				reject(res)
			})
		})
	}
	const updateSubmit = async (id: React.Key) => {
		handleSubmit(id)
			.then((res: any) => {
				if (res.code == '00000') {
					message.success('非标点数据提交成功')
					confirmModal.off()
					tableForm.current?.tableInit()
				} else {
					message.error(res.msg)
				}
			})
			.catch(err => {
				console.log(err)
				setModalData({
					title: '提交失败',
					description: '',
					onCancel: () => confirmModal.off(),
					warningMsg: '提交失败，请检查！',
					content: err.msg,
					footer: [
						{
							key: 'back',
							type: 'primary',
							onClick: () => confirmModal.off(),
							btnText: '确定'
						}
					]
				})
				confirmModal.on()
			})
	}
	useMount(() => {
		getCateData()
	})
	const getCateData = async () => {
		const res = await getCategoryTree()
		let tempData = res.data
		const convertData = (data: Array<any>) => {
			data.forEach(item => {
				if (item.children) {
					convertData(item.children)
				}
				item.key = item.id
			})
		}
		convertData(tempData)
		setCateOptions(tempData)
	}

	return (
		<>
			<TabRender
				tableId="apply"
				ref={tableForm}
				query={{ properties: formInputList(cateOptions) }}
				actions={
					user.customerType == 1
						? [
								{
									src: '/commodity/non-standard/create',
									type: 'primary',
									onClick: () => navigate(toAdminPath('/commodity/non-standard/create')),
									icon: <PlusOutlined />,
									text: '新增'
								}
						  ]
						: []
				}
				columns={columns}
				rowKey="id"
				onRequest={onRequest}
			/>
			{confirmModalVisible && <CompConfirmModal visible={confirmModalVisible} {...modalData} />}
			{showResult && <ResultModal visible={showResult} {...resultData} onOk={() => setShowResult(false)} />}
		</>
	)
}
