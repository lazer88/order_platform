import React, { useEffect, useRef } from '@shared/deps/react'
import Approval, { ACP } from '@/components/approval'
import {
	getInvoicingApprovalInfo,
	getInvoicingApprovalCenterInfo,
	getInvoiceApprovalInfo,
	getInvoiceApprovalCenterInfo,
	getInvoiceOfCommodityApprovalInfo,
	getInvoiceOfCommodityApprovalCenterInfo
} from '@/api/finance/invoicing'
import { useLocation } from 'react-router-dom'
import { Locations, Columns, InvoiceColumns, State } from '../view/interface'
import ReactBus from '@/utils/react-bus'
import Template from '@/components/template'
import { Divider, Popover, Tag, Typography } from '@shared/deps/antd'
import style from '../view/style.module.scss'
import FormRender, { FormInstance } from '@/components/form-render'
import { useSetState } from '@shared/deps/ahooks'
import { EyeInvisibleOutlined, EyeOutlined } from '@ant-design/icons'
import { fromDataHandler, getRefundAdjustmentInfo } from '../view/utils'
import { dict } from '../../config'
import {
	financeInvoiceApplicationInvoiceStatusColorMap,
	financeInvoiceApplicationStatusColorMap,
	schema
} from '../view/config'
import refundAdjustmentInfo from '../view/refund-adjustment-info'
import dayjs from '@shared/deps/dayjs'

const Index: React.FC = () => {
	const aref = useRef<ACP>(null)
	const form = useRef<FormInstance>(null)
	const { state: HistoryState } = useLocation() as Locations
	const [state, setState] = useSetState<State>({ loading: false, sensitive: true, data: {} })
	const { sensitive } = state

	const suffix: React.FC = () => {
		return (
			<span onClick={() => setState({ sensitive: !sensitive })} style={{ cursor: 'pointer' }}>
				<Template open={sensitive} fillers={<EyeOutlined />}>
					<EyeInvisibleOutlined />
				</Template>
			</span>
		)
	}

	const onViewRefundPaymentInfo = (deliveryInfoId?: number) => {
		return new Promise<void>(resolve => {
			getRefundAdjustmentInfo(deliveryInfoId)
				.then(refundAdjustmentInfo => {
					form.current?.setValueByPath('refundAdjustmentInfo', refundAdjustmentInfo)
					resolve()
				})
				.catch(resolve)
		})
	}

	const init = () => {
		const { businessKey, id, path = '/admin/approval' } = HistoryState ?? {}
		const invoicingId = businessKey ?? id ?? ''
		const approvalFetchersByPath = {
			'/admin/approval': [
				getInvoicingApprovalCenterInfo,
				getInvoiceApprovalCenterInfo,
				getInvoiceOfCommodityApprovalCenterInfo
			],
			'/admin/finance/invoicing': [
				getInvoicingApprovalInfo,
				getInvoiceApprovalInfo,
				getInvoiceOfCommodityApprovalInfo
			]
		} as const
		const [
			getCurrentInvoicingApprovalInfo,
			getCurrentInvoiceApprovalInfo,
			getCurrentInvoiceOfCommodityApprovalInfo
		] = approvalFetchersByPath[path as keyof typeof approvalFetchersByPath]
		console.log(path)
		const list = [
			getCurrentInvoicingApprovalInfo(invoicingId),
			getCurrentInvoiceApprovalInfo<Partial<InvoiceColumns>>({ id: invoicingId, isDataMask: false }),
			getCurrentInvoiceOfCommodityApprovalInfo<Partial<Columns>[]>(invoicingId)
		] as const
		aref.current?.toggle?.()
		Promise.all(list)
			.then(result => {
				const [{ data: invoiceOfCustomerInfo }, { data: invoice }, { data: commodityList }] =
					result as unknown as [
						{ data?: State['data'] },
						{ data?: Partial<InvoiceColumns> },
						{ data?: Partial<Columns>[] }
					]
				const { applicationTime } = invoiceOfCustomerInfo ?? {}
				form.current?.setValues({
					...fromDataHandler(invoice ?? {}),
					commodityList
				})
				setState({
					data: {
						...invoiceOfCustomerInfo,
						sellerSubjectName: '珠海格力电器股份有限公司香洲分公司', // 临时写死销售方主体
						applicationTime: applicationTime ? dayjs(applicationTime).format('YYYY-MM-DD HH:mm:ss') : '--'
					}
				})
				ReactBus.$emit('update-sub-menu', { ...HistoryState })
				aref.current?.onAsyncInit?.().then(taskInfo => {
					if (!taskInfo) {
						aref.current?.onSetApprovalProps?.('okButtonProps', { show: false })
					}
					aref.current?.toggle?.()
				})
			})
			.catch(() => {
				aref.current?.toggle?.()
			})
	}

	useEffect(init, [])

	return (
		<Approval ref={aref}>
			<header className={style.header}>
				<div className={style.title}>
					<div className={style.title_text}>
						<Typography.Text strong>申请单号: {state.data?.code}</Typography.Text>
						<Template open={!!state.data?.applicationStatus}>
							<Tag color={financeInvoiceApplicationStatusColorMap[state.data?.applicationStatus ?? '']}>
								{dict.finance_invoice_application_status?.[state.data?.applicationStatus ?? '']}
							</Tag>
						</Template>
						<Template open={!!state.data?.invoiceStatus}>
							<Tag
								color={financeInvoiceApplicationInvoiceStatusColorMap[state.data?.invoiceStatus ?? '']}
							>
								{dict.finance_invoice_application_invoice_status?.[state.data?.invoiceStatus ?? '']}
							</Tag>
						</Template>
					</div>
				</div>
				<div className={style.info}>
					<div className={style.info_item}>
						<label className={style.info_item_label}>购买方</label>
						<span className={style.info_item_value}>
							<Popover content={state.data.purchaserOutletsName} placement="topLeft">
								{state.data.purchaserOutletsName ?? '--'}
							</Popover>
						</span>
					</div>
					<div className={style.info_item}>
						<label className={style.info_item_label}>销售方主体</label>
						<span className={style.info_item_value}>
							<Popover content={state.data.sellerSubjectName} placement="topLeft">
								{state.data.sellerSubjectName ?? '--'}
							</Popover>
						</span>
					</div>
					<div className={style.info_item}>
						<label className={style.info_item_label}>发票接收人</label>
						<span className={style.info_item_value}>
							<Popover content={state.data.recipient} placement="topLeft">
								{state.data.recipient ?? '--'}
							</Popover>
						</span>
					</div>
					<div className={style.info_item}>
						<label className={style.info_item_label}>申请人</label>
						<span className={style.info_item_value}>
							<Popover content={state.data.applicantName} placement="topLeft">
								{state.data.applicantName ?? '--'}
							</Popover>
						</span>
					</div>
					<div className={style.info_item}>
						<label className={style.info_item_label}>申请人组织</label>
						<span className={style.info_item_value}>
							<Popover content={state.data.applicantOwnerOrgPath} placement="topLeft">
								{state.data.applicantOwnerOrgPath ?? ''}
							</Popover>
						</span>
					</div>
					<div className={style.info_item}>
						<label className={style.info_item_label}>申请时间</label>
						<span className={style.info_item_value}>{state.data.applicationTime}</span>
					</div>
				</div>
			</header>
			<Divider style={{ margin: '16px 0' }} />
			<FormRender
				ref={form}
				className={style.form}
				schema={schema({ suffix, sensitive, onViewRefundPaymentInfo })}
				widgets={{ refundAdjustmentInfo }}
			/>
		</Approval>
	)
}

export default Index
