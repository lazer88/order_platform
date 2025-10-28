import React, { useEffect } from '@shared/deps/react'
import { qrCode, xmlToJson } from './utils'
import { useSetState } from '@shared/deps/ahooks'
import { FCP, State } from './interface'
import style from './style.module.scss'
import dayjs from '@shared/deps/dayjs'
import { cx } from '@shared/deps'

const Index: React.FC<Partial<FCP>> = props => {
	const [state, setState] = useSetState<Partial<State>>({})
	const init = () => {
		if (props.xml) {
			const fr = new FileReader()
			fr.onload = async () => {
				const xml = fr.result as string
				const parser = new DOMParser()
				const xmlDoc = parser.parseFromString(xml, 'text/xml')
				const json = xmlToJson(xmlDoc)
				const { EInvoice } = json
				const { Header, TaxSupervisionInfo, EInvoiceData } = EInvoice
				const { InherentLabel } = Header
				const { EInvoiceType, GeneralOrSpecialVAT } = InherentLabel
				const { InvoiceNumber, IssueTime, TaxBureauName } = TaxSupervisionInfo
				const {
					BasicInformation,
					BuyerInformation,
					SellerInformation,
					IssuItemInformation,
					AdditionalInformation
				} = EInvoiceData
				const title = `${EInvoiceType.LabelName}（${GeneralOrSpecialVAT.LabelName}）`
				const taxBureauName = TaxBureauName.replaceAll('国家税务总局', '')
				const {
					TotalTaxAm,
					TotalAmWithoutTax,
					TotalTaxIncludedAmountInChinese,
					TotalTaxIncludedAmount,
					Drawer
				} = BasicInformation
				const qrDate = dayjs(IssueTime).format('YYYYMMDD')
				const qrUrl = `01,32,,${InvoiceNumber},${TotalTaxIncludedAmount},${qrDate},,55ED`
				const qr = await qrCode(qrUrl)
				const { BuyerName, BuyerIdNum } = BuyerInformation
				const { SellerName, SellerIdNum } = SellerInformation
				setState({
					qr,
					title,
					code: InvoiceNumber,
					date: dayjs(IssueTime).format('YYYY年MM月DD日'),
					taxBureauName,
					buyer: {
						name: BuyerName,
						code: BuyerIdNum
					},
					seller: {
						name: SellerName,
						code: SellerIdNum
					},
					list: IssuItemInformation,
					TotalTaxAm,
					TotalAmWithoutTax,
					TotalTaxIncludedAmountInChinese,
					TotalTaxIncludedAmount,
					Drawer,
					AdditionalInformation
				})
			}
			fr.readAsText(props.xml)
		}
	}

	useEffect(init, [])

	return (
		<div className={style.invoice_xml}>
			<header className={style.header}>
				<div className={style.qr}>
					<img width={100} height={100} src={state.qr} />
				</div>
				<div className={style.title}>
					<div className={style.title_text}>{state.title}</div>
					<div className={style.title_line} />
					<div className={style.seals}>
						<svg className={style.seal_a} viewBox="0 0 94 58">
							<path d="M 8,34 A 38,21 0 1,1 86,34" id="circle-seal" fill="transparent" />
							<path d="M 8,29 A 38,21 0 1,0 86,29" id="circle-seal-2" fill="transparent" />
							<text textAnchor="middle">
								<textPath
									xlinkHref="#circle-seal"
									startOffset="50%"
									fontSize={9}
									fontWeight="bold"
									fill="#da2629"
								>
									全国统一发票监制章
								</textPath>
								<textPath
									xlinkHref="#circle-seal-2"
									startOffset="50%"
									fontSize={9}
									fontWeight="bold"
									fill="#da2629"
								>
									{state.taxBureauName}
								</textPath>
							</text>
						</svg>
						<div className={style.seal_b}>国家税务总局</div>
					</div>
				</div>
				<div className={style.title_right}>
					<div className={style.invoice_code}>
						<label>发票号码: </label>
						<span className={style.info_text}>{state.code}</span>
					</div>
					<div className={style.invoice_code}>
						<label>开票日期: </label>
						<span className={style.info_text}>{state.date}</span>
					</div>
				</div>
			</header>
			<main className={style.main}>
				<div className={style.content}>
					<div className={cx(style.content_item, style.buyer)}>
						<div className={style.info_title}>购买方信息</div>
						<div className={style.info_content}>
							<div className={style.info_item}>
								<label>名称: </label>
								<span className={style.info_text}>{state.buyer?.name}</span>
							</div>
							<div className={style.info_item}>
								<label>统一社会信用代码/纳税人识别号: </label>
								<span className={style.info_text}>{state.buyer?.code}</span>
							</div>
						</div>
					</div>
					<div className={cx(style.content_item, style.seller)}>
						<div className={style.info_title}>销售方信息</div>
						<div className={style.info_content}>
							<div className={style.info_item}>
								<label>名称: </label>
								<span className={style.info_text}>{state.seller?.name}</span>
							</div>
							<div className={style.info_item}>
								<label>统一社会信用代码/纳税人识别号: </label>
								<span className={style.info_text}>{state.seller?.code}</span>
							</div>
						</div>
					</div>
				</div>
				<table className={style.table}>
					<colgroup>
						<col style={{ width: '15%' }} />
					</colgroup>
					<thead>
						<tr>
							<th>项目名称</th>
							<th>规格型号</th>
							<th>单 位</th>
							<th className={style.text_right}>数 量</th>
							<th className={style.text_right}>单 价</th>
							<th className={style.text_right}>金 额</th>
							<th>税率/征收率</th>
							<th className={style.text_right}>税 额</th>
						</tr>
					</thead>
					<tbody>
						{state.list?.map((item, index) => {
							return (
								<tr key={index}>
									<td>{item.ItemName}</td>
									<td className={style.text_center}>{item.SpecMod}</td>
									<td className={style.text_center}>{item.MeaUnits}</td>
									<td className={style.text_right}>{item.Quantity}</td>
									<td className={style.text_right}>{item.UnPrice}</td>
									<td className={style.text_right}>{item.Amount}</td>
									<td className={style.text_center}>{Number(item.TaxRate) * 100}%</td>
									<td className={style.text_right}>{item.ComTaxAm}</td>
								</tr>
							)
						})}
					</tbody>
					<tfoot>
						<tr>
							<td className={style.text_center}>合计</td>
							<td colSpan={4} />
							<td className={style.text_right} style={{ color: '#020000' }}>
								¥{state.TotalAmWithoutTax}
							</td>
							<td />
							<td className={style.text_right} style={{ color: '#020000' }}>
								¥{state.TotalTaxAm}
							</td>
						</tr>
					</tfoot>
				</table>
				<div className={style.total}>
					<label className={style.info_label}>价税合计(大写)</label>
					<div className={style.total_item}>
						<span className={style.info_text}>{state.TotalTaxIncludedAmountInChinese}</span>
						<div className={style.total_number}>
							<label>(小写)</label>
							<span className={style.info_text}>¥{state.TotalTaxIncludedAmount}</span>
						</div>
					</div>
				</div>
				<div className={style.additional_information}>
					<label className={style.info_label}>备注</label>
					<div className={style.info_text}>{Object.values(state.AdditionalInformation ?? {}).join(' ')}</div>
				</div>
			</main>
			<footer className={style.footer}>
				<label className={style.info_label}>开票人: </label>
				<span className={style.info_text}>{state.Drawer}</span>
			</footer>
		</div>
	)
}

export default Index
