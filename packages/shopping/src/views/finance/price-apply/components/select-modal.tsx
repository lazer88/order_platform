import {
	listEffectiveStandardPrice,
	pageLeadingList,
	pagePolicyPrice4PriceApplication,
	pagePolicyPrice4PriceApplicationWithBatch
} from '@/api/finance/price-apply'
import FormRender, { FormInstance, Schema } from '@/components/form-render'
import { showStringByLength } from '@/utils/common'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Button, Modal, Space, Table } from '@shared/deps/antd'
import { useContext, useEffect, useRef, useState } from '@shared/deps/react'
import { useLocation } from 'react-router-dom'
import { lodashToFixed } from './const'
import { ExclamationCircleTwoTone } from '@ant-design/icons'
import warningIcon from '@/assets/images/icons/warning.png'
import { getOppStatusColor } from '@/views/consult/consult-technology/other/const'
import { MainContext } from '@/components/layouts'

interface props {
	selectModal: {
		visible: boolean
		type: number | string // 1-选择项目 2-选择政策 3-批量使用政策
		id: number
		productionCodeId: number,
		commodityKeyList?: { [key: string]: number | string }[]
		keyList?: string[]
	}
	onClose: Function
	onAdd: Function
	dict: any
	proiectId: number[]
	summary: any
	supplier: number
	customePageSize?: number
	setCustomePageSize?: Function
}

export default (props: props) => {
	const { selectModal, onClose, onAdd, dict, proiectId, summary, supplier, customePageSize, setCustomePageSize } = props
	const formRef = useRef<FormInstance>(null)
	const { state } = useLocation()
	const modalTitle: Record<number | string, string> = {
		1: '选择项目',
		2: '选择政策',
		3: '批量使用政策',
	}

	const [tableData, setTableData] = useSetState<{
		data: any[]
		loading: boolean
		total: number
		page: number
		size: number
		param: any
	}>({
		data: [],
		loading: false,
		total: 0,
		page: 1,
		size: customePageSize ?? 10,
		param: {}
	})
	const [selectionType, setSelectionType] = useState<'checkbox' | 'radio'>('checkbox')
	const [footerLoading, setFooterloading] = useState(false)
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const [selectedRows, setSelectedRows] = useState<any>([])
	const rowSelection = {
		type: selectionType,
		selectedRowKeys: selectedRowKey,
		preserveSelectedRowKeys: true,
		onChange: (selectedRowKeys: React.Key[], selectedRows: any[]) => {
			setSelectedRowKey(selectedRowKeys)
			setSelectedRows(selectedRows)
		},
		getCheckboxProps: (record: any) => ({
			disabled:
				selectModal.type === 1
					? proiectId && proiectId.includes(record.id)
					: record.availablePolicyNum == 0
						? true
						: false
		})
	}
	const blank = () => <></>
	const policyTitle = () => {
		return <div style={{ paddingLeft: '16px', opacity: 'revert' }}>
			<div style={{
				marginLeft: 'auto',
				color: '#666666',
				textAlign: 'end',
				marginBottom: '8px'
			}}>
				已选择<span style={{ color: '#503FA6' }}> {selectModal.commodityKeyList?.length} </span>项
			</div>
			<div style={{ fontWeight: 'bold', marginBottom: '8px' }}>
				选择政策
			</div>
			<div style={{ fontSize: '12px', color: '#333333', marginBottom: '8px' }}>
				已勾选商品将使用以下选择的政策，
			</div>
			<div >
				<ExclamationCircleTwoTone style={{ marginLeft: '-16px', marginRight: '4px' }} twoToneColor="#F03C3C" />
				<span style={{ color: '#F03C3C' }}>请确认，是否继续？</span>
			</div>
		</div>
	}
	const FormFooter = () => (
		<div style={{ width: '100%' }}>
			<Space
				size={16}
				style={{
					display: 'flex',
					justifyContent: 'end',
					alignItems: 'center'
				}}
			>
				<Button
					type="primary"
					ghost
					onClick={() => {
						formRef.current?.resetFields()
						if (selectModal.type === 1) {
							getPageLeadingList({ page: 1, size: 10 })
						} else {
							getPagePolicyPrice4PriceApplication({ page: 1, size: 10 })
						}
					}}
				>
					重置
				</Button>
				<Button
					type="primary"
					onClick={() => {
						const param = formRef.current?.getValues()
						if (selectModal.type === 1) {
							getPageLeadingList({
								projectNameAllLike: param.projectName,
								projectCodeAllLike: param.projectCode,
								page: 1,
								size: 10
							})
						} else {
							getPagePolicyPrice4PriceApplication({
								policyPriceNameAllLike: param.policyName,
								page: 1,
								size: 10
							})
						}
					}}
				>
					查询
				</Button>
			</Space>
		</div>
	)
	const formList: Schema = {
		type: 'object',
		column: 3,
		labelWidth: 90,
		displayType: 'row',

		properties: {
			projectName: {
				type: 'string',
				title: '项目名称',
				widget: 'input',
				hidden: selectModal.type !== 1,
				placeholder: '请输入项目名称',
				props: {
					maxLength: 100
				}
			},
			projectCode: {
				type: 'string',
				title: '项目编码',
				widget: 'input',
				hidden: selectModal.type !== 1,
				placeholder: '请输入项目编码',
				props: {
					maxLength: 100
				}
			},
			policyTitle: {
				type: 'string',
				hidden: selectModal.type !== 3,
				width: '100%',
				title: '',
				widget: 'policyTitle'
			},
			policyName: {
				type: 'string',
				title: '政策名称',
				widget: 'input',
				hidden: selectModal.type === 1,
				width: selectModal.type === 3 ? '50%' : '33.33%',
				placeholder: '请输入政策名称',
				props: {
					maxLength: 100
				}
			},
			blank: {
				type: 'string',
				hidden: selectModal.type !== 2,
				title: '',
				widget: 'blank'
			},
			Footer: {
				type: 'string',
				width: selectModal.type === 3 ? '50%' : selectModal.type === 2 ? '66.66%' : '33.33%',
				widget: 'FormFooter'
			}
		}
	}
	const Footer = () => (
		<div
			style={{
				display: 'flex',
				justifyContent: 'end',
				alignItems: 'center'
			}}
		>
			<Space size={16}>
				<Button type="primary" ghost onClick={() => onClose(selectModal.type)}>
					取消
				</Button>
				<Button
					type="primary"
					loading={footerLoading}
					onClick={() => {
						setFooterloading(true)
						if (selectModal.type === 1) {
							onAdd({ type: selectModal.type, ...selectedRows[0] }).finally(() => {
								setFooterloading(false)
							})
						} else {
							onAdd({ type: selectModal.type, ...selectedRows[0], id: selectModal.id }).finally(() => {
								setFooterloading(false)
							})
						}
					}}
				>
					{selectModal.type === 3 ? '批量使用' : '确定'}
				</Button>
			</Space>
		</div>
	)
	const getColumns = useMemoizedFn(() => {
		const project = [
			{
				title: '序号',
				render: (text: string, record: any, index: number) => <>{index + 1}</>
			},
			{ title: '项目名称', dataIndex: 'name', render: (text: string) => showStringByLength(text, 12) },
			{ title: '项目编码', dataIndex: 'projectCode' },
			{
				title: '项目类型',
				dataIndex: 'projectType',
				render: (text: number) => dict.oppty_project_type[text]
			},
			{
				title: '项目状态',
				dataIndex: 'projectStatus',
				render: (text: number) => <span style={{ color: getOppStatusColor(text) }}>{text ? dict.oppty_project_status[text] : ''}</span>
			},
			{
				title: '对口业务科室',
				dataIndex: 'businessDepartment',
				render: (text: string) => text ? showStringByLength(text, 12) : '--'
			},
		]
		const policy = [
			{
				title: '序号',
				width: 70,
				render: (text: string, record: any, index: number) => <>{index + 1}</>
			},
			{
				title: '政策名称',
				dataIndex: 'policyPriceName',
				render: (text: string) => showStringByLength(text, 12)
			},
			{ title: '政策单价(元)', dataIndex: 'policyPrice' },
			{
				title: '可使用政策数量',
				dataIndex: 'availablePolicyNum',
				render: (text: number, record: any) => (record.numConfig == 1 ? '不限制' : text)
			}
		]
		if (selectModal.type === 3) {
			policy.splice(2)
		}
		return selectModal.type === 1 ? project : policy
	})
	const getPagePolicyPrice4PriceApplication = useMemoizedFn(async (param: any) => {
		setTableData({ loading: true })
		if (selectModal.type === 2) {
			await pagePolicyPrice4PriceApplication({
				// 获取政策列表
				priceApplicationId: state?.type === 'edit' ? state?.id : null,
				commodityKey: {
					commodityId: selectModal.id,
					productionCodeId: selectModal.productionCodeId
				},
				...param
			}).then(({ data }) => {
				setTableData({
					data: data?.records,
					page: data?.current,
					size: data?.size,
					total: data?.total,
					param,
				})
			})
		} else {
			const paramObject = state?.type === 'edit'
				? {
					currentOutletsId: summary.applicantId,
					parentChannelOutletsId: summary.receiverChannelOutletsId,
					priceApplicationId: state?.id
				}
				: {
					parentChannelOutletsId: supplier
				}
			await pagePolicyPrice4PriceApplicationWithBatch({
				...paramObject,
				commodityKeyList: selectModal.commodityKeyList,
				...param
			}).then(({ data }) => {
				setTableData({
					data: data?.records,
					page: data?.current,
					size: data?.size,
					total: data?.total,
					param
				})
			})
		}

		setTableData({ loading: false })
	})
	const getPageLeadingList = useMemoizedFn((param: any) => {
		setTableData({ loading: true })
		pageLeadingList({
			excludeProjectTypeList: [1], // 固定-预报单
			...param
		})
			.then(res => {
				setTableData({
					data: res.data.records,
					page: res.data.current,
					size: res.data.size,
					total: res.data.total,
					param
				})
			})
			.finally(() => {
				setTableData({ loading: false })
			})
	})


	const init = useMemoizedFn(() => {
		setSelectionType('radio')
		if (selectModal.visible) {
			if (selectModal.type === 1) {
				getPageLeadingList({ page: 1, size: customePageSize ?? 10 })
			} else {
				getPagePolicyPrice4PriceApplication({ page: 1, size: customePageSize ?? 10 })
			}
		} else {
			formRef.current?.resetFields()
			setSelectedRowKey([])
			setTableData({ data: [], loading: false })
		}
	})

	const { scrollSize } = useContext(MainContext)
	const scrollSizeY: Record<number | string, number> = {
		1: 285,
		2: 229,
		3: 354
	}

	useEffect(init, [selectModal, customePageSize])

	return (
		<>
			<Modal
				title={modalTitle?.[selectModal.type]}
				open={selectModal.visible}
				width={'calc(100vw - 240px)'}
				onCancel={() => onClose(selectModal.type)}
				style={{ top: 60 }}
				footer={<Footer />}
			>
				<div>
					<FormRender
						// className={modules.content}
						style={{ width: '100%' }}
						ref={formRef}
						colon={false}
						schema={formList}
						widgets={{ FormFooter, blank, policyTitle }}
					/>
				</div>
				<Table
					columns={getColumns()}
					dataSource={tableData.data}
					loading={tableData.loading}
					rowKey={selectModal.type === 1 ? 'id' : 'policyPriceId'}
					rowSelection={rowSelection}
					scroll={{ y: (scrollSize?.height ?? 0) - scrollSizeY[selectModal.type] }}
					// className={modules.Table}
					pagination={{
						disabled: tableData.loading,
						showQuickJumper: true,
						showSizeChanger: true,
						pageSize: tableData.size,
						current: tableData.page,
						total: tableData.total,
						showTotal: () => `共 ${tableData.total} 条记录`,
						pageSizeOptions: [10, 20, 30, 50, 100],
						onChange: (page, size) => {
							if (size !== customePageSize) {
								setCustomePageSize && setCustomePageSize(size)
							}
							if (selectModal.type === 1) {
								getPageLeadingList({
									...tableData.param,
									page,
									size
								})
							} else {
								getPagePolicyPrice4PriceApplication({
									...tableData.param,
									page,
									size
								})
							}
						}
					}}
				></Table>
				<div style={{ position: 'relative' }}>
					{
						selectModal.type === 1 &&
						<div style={{
							position: 'relative',
							width: 'calc(100% + 32px)',
							height: '30px',
							lineHeight: '30px',
							left: '-16px',
							backgroundColor: '#ffe1e4',
							marginTop: '16px'
						}}>
							<img style={{ width: '16px', height: '16px', marginLeft: '16px', marginRight: '8px', marginTop: '-3px' }} src={warningIcon} />
							<span style={{ color: '#FF5F67' }}>{`注意：【关联项目】切换，【价格清单】将被清除`}</span>
						</div>
					}
				</div>
			</Modal>
		</>
	)
}
