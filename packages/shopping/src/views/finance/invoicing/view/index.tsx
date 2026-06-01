import Link from '@/components/link'
import useLocation from '@/hooks/use-location'
import Template from '@/components/template'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { Divider, Popover, Spin, Tag, Typography } from '@shared/deps/antd'
import React, { useEffect, useRef } from '@shared/deps/react'

import style from './style.module.scss'
import FormRender, { FormInstance } from '@/components/form-render'
import { schema } from './config'
import { useBoolean, useSetState } from '@shared/deps/ahooks'
import { DownloadOutlined, EyeInvisibleOutlined, EyeOutlined } from '@ant-design/icons'
import { getInvoiceInfo, getInvoiceOfCommodityInfo, getInvoiceOfCustomerInfo } from '@/api/finance/invoicing'
import { Locations, Columns, State } from './interface'
import { fromDataHandler } from '../create/components/invoicing-info/utils'
import type { Columns as InvoiceColumns } from '../create/components/invoicing-info/invoice-select/interface'
import { dict } from '../config'
import { financeInvoiceApplicationInvoiceStatusColorMap, financeInvoiceApplicationStatusColorMap } from './config'
import { ACTION } from '../interface'
import Download from './download'
import dayjs from '@shared/deps/dayjs'

interface FCP {
	status: 'view' | 'approval'
}

const Index: React.FC<FCP> = props => {
	const { state: HistoryState } = useLocation() as Locations
	const from = useRef<FormInstance>(null)
	const [sensitive, setSensitive] = useBoolean(true)
	const [state, setState] = useSetState<State>({ loading: false, data: {} })

	const suffix: React.FC = () => {
		return (
			<span onClick={setSensitive.toggle} style={{ cursor: 'pointer' }}>
				<Template open={sensitive} fillers={<EyeOutlined />}>
					<EyeInvisibleOutlined />
				</Template>
			</span>
		)
	}

	const init = () => {
		const list = [
			getInvoiceOfCustomerInfo(HistoryState?.id ?? 0),
			getInvoiceInfo<Partial<InvoiceColumns>>({ id: HistoryState?.id, isDataMask: false }),
			getInvoiceOfCommodityInfo<Partial<Columns>[]>(HistoryState?.id ?? 0)
		]
		setState({ loading: true })
		Promise.all(list)
			.then(result => {
				const [{ data: invoiceOfCustomerInfo }, { data: invoice }, { data: commodityList }] =
					result as unknown as [
						{ data?: State['data'] },
						{ data?: Partial<InvoiceColumns> },
						{ data?: Partial<Columns>[] }
					]

				const { applicationTime, invoiceNo, invoiceCode, invoiceDate } = invoiceOfCustomerInfo ?? {}
				const { type } = invoice ?? {}
				from.current?.setValues({
					...fromDataHandler(invoice ?? {}),
					invoiceNo,
					invoiceCode,
					invoiceDate: invoiceDate ? dayjs(invoiceDate).format('YYYY-MM-DD') : void 0,
					commodityList
				})
				setState({
					data: {
						...invoiceOfCustomerInfo,
						sellerSubjectName: '珠海格力电器股份有限公司香洲分公司', // 临时写死销售方主体
						applicationTime: applicationTime ? dayjs(applicationTime).format('YYYY-MM-DD HH:mm:ss') : '--',
						invoiceType: type
					}
				})
			})
			.finally(() => {
				setState({ loading: false })
			})
	}

	useEffect(init, [])

	return (
		<Spin wrapperClassName={style.spin} spinning={state.loading}>
			<header className={style.header}>
				<div className={style.title}>
					<div className={style.title_text}>
						<Typography.Text strong style={{ fontSize: 16 }}>
							申请单号: {state.data?.code}
						</Typography.Text>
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
					<Template open={HistoryState?.statusActionList?.includes(ACTION.APPROVE)}>
						<Link to={'/finance/invoicing/approval'}
							state={{ ...HistoryState, businessKey: HistoryState?.id, path: toPath('/finance/invoicing') }}
						>
							审批单
						</Link>
					</Template>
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
			<Divider />
			<FormRender
				ref={from}
				className={style.form}
				schema={schema({
					invoiceStatus: state.data?.invoiceStatus,
					invoiceType: state.data.invoiceType,
					download: () => <Download id={HistoryState?.id} />,
					suffix,
					sensitive
				})}
			/>
		</Spin>
	)
}

export default Index
