import { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { Descriptions, message, Tabs } from '@shared/deps/antd'
import { PlusOutlined } from '@/assets/images/icons'
import { getBtnJurisdiction, getDictInfo } from '@/utils'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { useNavigate } from 'react-router-dom'
import dayjs from '@shared/deps/dayjs'
import lodash from '@shared/deps/lodash'
import { useBoolean } from '@/hooks'
import Drawer from '@/components/drawer'
import TitleBar from '@/components/title-bar'
import { formInputList, getColumns, getStatusColor, schema } from './const'
import FormRender, { FormInstance, Schema } from '@/components/form-render'
import CompConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import ApproveTable from './components/approve-table'
import ChooseCommodity from './components/choose-commodity'
import { getCommodityList } from '@/api/finance/price-list'
import { getAuthorizationCategoryTree } from '@/api/commodity-management'
import {
	pageList,
	comMonthlyDeltail,
	comMonthlyAdd,
	comMonthlyMoveOut,
	comMonthlyDeleted
} from '@/api/commodity-management/monthly-plan-commodity'
import TabTable from '@/components/table-render/tab-table'
import TableRender, { TableRefProps, TabsProps } from '@/components/table-render'
import { useLocation } from 'react-router-dom'

const dict = await getDictInfo(
	'commodity_month_plan_model_status,commodity_month_plan_model_type,commodity_month_plan_model_approve_status,commodity_month_plan_model_log_action',
	false,
	void 0,
	false
)
export default function Index() {
	const { state } = useLocation()
	const [commodityActivePane, setCommodityActivePane] = useState('')
	const items = [
		{ label: '渠道', activePane: '1', key: 'channel' },
		{ label: '生产', activePane: '2', key: 'production' }
	]
	const [cateOptions, setCateOptions] = useState<any[]>([])
	const [showColumn, onShowColumn] = useBoolean(false)
	const [showTable, onShowTable] = useBoolean()
	const [showModal, onShowModal] = useBoolean()
	const [modalData, setModalData] = useState<Omit<ConfirmProps, 'visible'>>({
		title: '',
		description: '',
		onCancel: () => {}
	})
	const [drawerData, setDrawerData] = useState<any | null>(null)
	const formRef = useRef<FormInstance>(null)
	const tableForm = useRef<TableRefProps>(null)

	useEffect(() => {
		getCategoryTrees()
	}, [])

	const actionConf = (listType: string, activePane: string) => {
		console.log(listType, 'listType')
		return {
			view: {
				title: '查看',
				per: `/commodity-management/monthly-plan-commodity/${listType}/detail`,
				func: (id: number) => getDetail(id, activePane)
			},

			increase: {
				title: '添加',
				per: `/commodity-management/monthly-plan-commodity/${listType}/increase`,
				func: (id: number) => showConfirmModal(id, 'increase', activePane)
			},
			decrease: {
				title: '移出',
				per: `/commodity-management/monthly-plan-commodity/${listType}/decrease`,
				func: (id: number) => showConfirmModal(id, 'decrease', activePane)
			},
			delete: {
				title: '删除',
				per: `/commodity-management/monthly-plan-commodity/${listType}/delete`,
				func: (id: number) => showConfirmModal(id, 'delete', activePane)
			}
		}
	}

	const showConfirmModal = (id: React.Key, type: string, activePane: string) => {
		const modalOption: { [key: string]: Omit<ConfirmProps, 'visible'> } = {
			increase: {
				title: '添加确认',
				onCancel: () => onShowModal.off(),
				description: '添加月计划机型',
				content: <>添加后，即成为月计划机型</>,
				warningMsg: <>请确认，是否继续添加？</>,
				footer: [
					{
						key: 'back',
						onClick: () => onShowModal.off(),
						ghost: true,
						type: 'primary',
						btnText: '取消'
					},
					{
						key: 'submit',
						type: 'primary',
						showLoading: true,
						onClick: () => handleItem(id, 1, activePane),
						btnText: '添加'
					}
				]
			},
			decrease: {
				title: '移出确认',
				onCancel: () => onShowModal.off(),
				description: '移出月计划机型',
				content: <>移出后，即不是月计划机型</>,
				warningMsg: '请确认，是否继续移出？',
				footer: [
					{
						key: 'back',
						ghost: true,
						type: 'primary',
						onClick: () => onShowModal.off(),
						btnText: '取消'
					},
					{
						key: 'submit',
						ghost: true,
						danger: true,
						showLoading: true,
						onClick: () => handleItem(id, 2, activePane),
						btnText: '移出'
					}
				]
			},
			delete: {
				title: '删除确认',
				onCancel: () => onShowModal.off(),
				description: '商品删除',
				content: <>删除后，数据不可恢复。</>,
				warningMsg: '请确认，是否继续删除',
				footer: [
					{
						key: 'back',
						ghost: true,
						type: 'primary',
						onClick: () => onShowModal.off(),
						btnText: '取消'
					},
					{
						key: 'submit',
						ghost: true,
						danger: true,
						showLoading: true,
						onClick: () => handleItem(id, 3, activePane),
						btnText: '删除'
					}
				]
			}
		}
		setModalData(modalOption[type])
		onShowModal.on()
	}
	const handleItem = (id: React.Key, type: number, activePane: string) => {
		const typeConf: { [key: number]: { func: Function; successTxt: string; title: string } } = {
			1: {
				title: '添加',
				successTxt: '添加为月计划机型',
				func: comMonthlyAdd
			},
			2: {
				title: '移出',
				successTxt: '移出月计划机型',
				func: comMonthlyMoveOut
			},
			3: {
				title: '删除',
				successTxt: '删除',
				func: comMonthlyDeleted
			}
		}
		typeConf[type]
			.func({ id, type: activePane })
			.then((res: any) => {
				onShowModal.off()
				if (res.code == '00000') {
					message.success(`商品${typeConf[type].successTxt}成功`)
					onShowModal.off()
					tableForm.current?.tableInit()
				}
			})
			.catch((err: any) => {
				//  err.popupType 200  err.response.data.popupType 400
				// 400：没有商品授权 商品已不在月计划机型列表 此商品已被删除
				const popupType = err?.response?.data ? err.response.data.popupType : err.popupType
				const code = err?.response?.data ? err.response.data.code : err.code
				const msg = err?.response?.data ? err.response.data.msg : err.msg
				if (popupType == 2) {
					const msgObj: { [key: string]: { description: string; warninText: string } } = {
						G2873: {
							description: '商品已不在月计划机型列表',
							warninText: `${typeConf[type].title}失败`
						},
						G2874: {
							description: '没有商品权限',
							warninText: `${typeConf[type].title}失败`
						},
						G2875: {
							description: '商品已添加为月计划机型',
							warninText: `不可重复${typeConf[type].title}`
						},
						G2876: {
							description: '商品已不是月计划机型',
							warninText: `不可重复${typeConf[type].title}`
						},
						G2877: {
							description: msg,
							warninText: `${typeConf[type].title}失败`
						},
						G2878: {
							description: '此商品已删除',
							warninText: `不可重复${typeConf[type].title}`
						}
					}
					setModalData({
						title: `${typeConf[type].title}失败`,
						onCancel: () => onShowModal.off(),
						description: msgObj[code].description,
						warningMsg: `${msgObj[code].warninText}，请检查！`,
						footer: [
							{
								key: 'submit',
								type: 'primary',
								onClick: () => onShowModal.off(),
								btnText: '确定'
							}
						]
					})
					onShowModal.on()
				}
			})
	}
	const getDetail = (id: number, activePane: string) => {
		comMonthlyDeltail({ id, type: activePane })
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
					setDrawerData(data)
				}
			})
			.finally(() => {})
	}
	// 获取类目
	const getCategoryTrees = async () => {
		const res = await getAuthorizationCategoryTree()
		let tempData = res.data
		setCateOptions(tempData)
	}

	const onRequest = useMemoizedFn((key, values) => {
		console.log(key, 'onRequest')
		setCommodityActivePane(key)
		return new Promise<{ records: Partial<any>[]; total: number }>((resolve, reject) => {
			const newParams = lodash.cloneDeep(values)
			if (newParams.createdTime) {
				newParams.updatedTimeFrom = dayjs(newParams.createdTime[0]).format('YYYY-MM-DD') + ' 00:00:00'
				newParams.updatedTimeTo = dayjs(newParams.createdTime[1]).format('YYYY-MM-DD') + ' 23:59:59'
				delete newParams.createdTime
			}
			if (newParams?.categoryIdList && newParams?.categoryIdList.length > 0) {
				newParams.categoryIdList = newParams.categoryIdList?.map((i: any) => {
					return i[i.length - 1]
				})
			}
			pageList({ ...newParams, type: key })
				.then(res => {
					resolve(res.data)
					// 展示对应审批状态及节点名称，不同状态文本颜色不同；若所有数据【审批状态】均没有值，则不展示此列
					let show = res.data?.records?.some((i: any) => i.approveStatus)
					show ? onShowColumn.on() : onShowColumn.off()
				})
				.catch(reject)
		})
	})
	const titleBar = (props: any) => <TitleBar {...props} />
	const content = () => {
		const obj = [
			{ label: '类目', value: drawerData?.categoryNamePath },
			{ label: '型号', value: drawerData?.model },
			{ label: '编码', value: drawerData?.code },
			{
				label: '状态',
				value: ''
			}
		]
		return (
			<Descriptions style={{ width: '80%', margin: 'auto' }}>
				{obj.map((i: any) => {
					return (
						<Descriptions.Item key={i.label} label={i.label} span={i.label == '类目' ? 4 : 2}>
							{i.label == '状态' ? (
								<span style={{ color: getStatusColor(+drawerData?.status), fontWeight: 'bold' }}>
									{drawerData?.status
										? dict?.commodity_month_plan_model_status?.find(
												(i: any) => i.value == drawerData?.status + ''
										  )?.label
										: ''}
								</span>
							) : (
								<span>{i.value}</span>
							)}
						</Descriptions.Item>
					)
				})}
			</Descriptions>
		)
	}

	const creatClose = (update?: boolean) => {
		update ? tableForm.current?.tableInit() : ''
		onShowTable.off()
	}
	const chooseSchema = (cateOptions: any[]) => {
		const inputList: Schema = {
			categoryIdList: {
				title: '类目',
				type: 'array',
				widget: 'cascader',
				cellSpan: 2,
				placeholder: '请输入类目',
				props: {
					multiple: true,
					fieldNames: {
						label: 'name',
						value: 'id',
						children: 'children'
					},
					options: cateOptions,
					style: { width: '100%' },
					showCheckedStrategy: 'SHOW_CHILD',
					maxTagCount: 'responsive',
					displayRender: (label: string[]) => label.join('/')
				}
			},
			brand: {
				title: '品牌',
				type: 'string',
				max: 20,
				placeholder: '请输入品牌'
			},
			model: {
				title: '型号',
				type: 'string',
				max: 100,
				placeholder: '请输入型号'
			},
			code: {
				title: '商品编码',
				type: 'string',
				max: 100,
				placeholder: '请选择商品编码'
			}
		}
		return inputList
	}
	const tabs: Partial<TabsProps> = useMemo(() => {
		const getBtnJurisdictionTabs = items.filter(o =>
			getBtnJurisdiction(`/commodity-management/monthly-plan-commodity/${o.key}`)
		)
		return {
			items: getBtnJurisdictionTabs.map(item => {
				return {
					...item,
					ref: tableForm,
					query: {
						properties: formInputList(dict, cateOptions)
					},
					actions: [
						{
							src: `/commodity-management/monthly-plan-commodity/${item.key}/create`,
							type: 'primary',
							onClick: () => onShowTable.on(),
							icon: <PlusOutlined />,
							children: '新增'
						}
					],
					columns: getColumns(dict, actionConf(item.key, item.activePane), showColumn),
					onRequest: values => onRequest(item.activePane, values)
				}
			})
		}
	}, [state])
	return (
		<>
			<TableRender tabs={tabs} />
			{/* <Tabs className="tabs-not-top" defaultActiveKey={activePane} onChange={onChange}>
				{items
					.filter(o => getBtnJurisdiction(`/commodity-management/monthly-plan-commodity/${o.per}`))
					.map(i => {
						return <Tabs.TabPane tab={i.label} key={i.key}></Tabs.TabPane>
					})}
			</Tabs> */}
			{/* <TabTable
				cacheKey="apply"
				ref={tableForm}
				search={{ properties: formInputList(dict, cateOptions) }}
				actions={[
					{
						src: `/commodity-management/monthly-plan-commodity/${listType}/create`,
						type: 'primary',
						onClick: () => onShowTable.on(),
						icon: <PlusOutlined />,
						children: '新增'
					}
				]}
				scroll={{ x: 1600 }}
				columns={getColumns(dict, actionConf, showColumn)}
				rowKey="id"
				onRequest={onRequest}
			/> */}
			{cateOptions && showTable && (
				<ChooseCommodity
					title="新增月计划机型"
					type="checkbox"
					activePane={commodityActivePane}
					visible={showTable}
					headerSchema={chooseSchema(cateOptions)}
					getData={getCommodityList}
					onClose={creatClose}
				/>
			)}
			{showModal && <CompConfirmModal visible={showModal} {...modalData} />}
			{drawerData && (
				<Drawer
					width={670}
					title="查看"
					open={!!drawerData}
					closable={true}
					okButtonProps={{ show: false }}
					closeButtonProps={{ type: 'primary', value: '关闭', onClick: () => setDrawerData(null) }}
					onClose={() => {
						setDrawerData(null)
					}}
				>
					<FormRender
						ref={formRef}
						colon={false}
						schema={schema(dict, drawerData?.logVOList)}
						widgets={{ titleBar, content, ApproveTable }}
					/>
				</Drawer>
			)}
		</>
	)
}
