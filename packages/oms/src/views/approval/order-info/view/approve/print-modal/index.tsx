import React, { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { useReactToPrint } from 'react-to-print'
import { Button, Modal, Space, Spin } from '@shared/deps/antd'
import ScrollBar from '@/components/scroll-bar'
import { A4WidthPixels, A4hieght, A4ymm, ICommodityList, IprintData, handelPersion, headerData, processCommodityList } from './interface'
import { useMemoizedFn } from '@shared/deps/ahooks'
import modules from './print-modal.module.scss'
import { getOrderProxyContractFileInfo } from '@/api/order-management/order/approve'
import dayjs from '@shared/deps/dayjs'
import Decimal from 'decimal.js'
import { useBoolean } from '@/hooks'
import greePrintPic from '@/assets/images/gree-print.png'

interface IProps {
	visible: boolean
	orderId: number
	onClose: () => void
}

const Index: React.FC<IProps> = props => {
	const { visible, orderId, onClose } = props
	const contentRef = useRef<HTMLDivElement>(null)
	const [loading, setLoading] = useBoolean(false)
	const [rowHeights, setRowHeights] = useState<number[]>([])
	const [documentTitle, setDocumentTitle] = useState<string>('')
	const [printData, setPrintData] = useState<IprintData>({
		contractNo: '',
		orderInfoCode: '',
		projectCode: '',
		projectName: '',
		commodityList: [],
		totalQty: 0,
		totalPurchasePrice: '',
		totalPurchasePriceExcludeTax: ''
	})

	const isHandel = false
	// 固定合并的列（每页只显示一次）
	const STATIC_MERGE_COL = 'orderInfoCode'
	// 需要动态合并的列
	const DYNAMIC_MERGE_COLS = ['priceApplicationPriceCode', 'deviceName']

	useEffect(() => {
		init(orderId)
	}, [visible])

	const init = (orderId: number) => {
		setLoading.on()
		getOrderProxyContractFileInfo(orderId)
			.then(({ data }) => {
				setPrintData(processCommodityList(data))
			})
			.finally(() => {
				setLoading.off()
			})
	}
	console.log(A4hieght, 'A4hieght')

	// 动态分页逻辑
	const dynamicPagination = (data: ICommodityList[], rowHeights: number[]) => {
		const chunks: ICommodityList[][] = []
		let currentChunk: ICommodityList[] = []
		let currentHeight = 0
		let num = 1

		data?.forEach((item, index) => {
			const availableHeight = num < 2 ? 350 : A4hieght
			const rowHeight = rowHeights[index]
			// console.log(num, index, currentHeight + rowHeight, availableHeight, 'currentHeight + rowHeight')
			// 首次添加 或 当前行能放入剩余空间
			if (currentHeight + rowHeight <= availableHeight) {
				currentChunk.push(item)
				currentHeight += rowHeight
			} else {
				num++
				// 无法放入时创建新分页块
				chunks.push(currentChunk)
				currentChunk = [item]
				currentHeight = rowHeight
			}
		})
		if (currentChunk.length > 0) {
			chunks.push(currentChunk)
		}
		return chunks
	}
	// 生成合并信息（核心逻辑）
	const generateMergeInfo = (chunk: ICommodityList[]): any[][] => {
		const mergeInfo: any[][] = []
		const mergeState = new Map<string, { count: number; startIndex: number }>()
		chunk?.forEach((item, rowIndex) => {
			const currentMerge: any[] = []

			DYNAMIC_MERGE_COLS.forEach(col => {
				const currentValue = item[col]

				if (rowIndex === 0) {
					// 初始化第一行
					currentMerge.push({ rowSpan: 1, value: currentValue })
					mergeState.set(col, { count: 1, startIndex: 0 })
				} else {
					const prevValue = chunk[rowIndex - 1][col]
					const state = mergeState.get(col)!
					if (currentValue === prevValue) {
						// 相同值，合并计数
						state.count += 1
						// 更新起始行
						// console.log(mergeInfo[state.startIndex][DYNAMIC_MERGE_COLS.indexOf(col)].rowSpan, 333)
						mergeInfo[state.startIndex][DYNAMIC_MERGE_COLS.indexOf(col)].rowSpan = state.count
						currentMerge.push({ rowSpan: 0, value: null })
					} else {
						// 新值，重置状态
						currentMerge.push({ rowSpan: 1, value: currentValue })
						mergeState.set(col, { count: 1, startIndex: rowIndex })
					}
				}
			})
			mergeInfo.push(currentMerge)
		})

		return mergeInfo
	}

	// 生成分页块
	const dataChunks = useMemo(() => {
		if (rowHeights.length === printData.commodityList?.length) {
			return dynamicPagination(printData.commodityList, rowHeights)
		}
		return [printData.commodityList || []]
	}, [printData.commodityList, rowHeights])

	console.log(dataChunks, 'dataChunks')
	// 测量行高
	useEffect(() => {
		if (contentRef.current) {
			const rows = contentRef.current.querySelectorAll('tbody tr')
			const heights = Array.from(rows).map(row => (row as HTMLElement).offsetHeight)
			setRowHeights(heights)
		}
		const uniquePriceApplicationPriceCodes = Array.from(
			new Set(
				printData.commodityList.map(
					(item: { priceApplicationPriceCode: string }) => item.priceApplicationPriceCode
				)
			)
		)
		// 组合成一个新的字符串
		const resultString = uniquePriceApplicationPriceCodes.join('')
		//   const title = `${resultString}[${printData.orderInfoCode}]${printData.projectName}`
		let title = `${resultString}`
		if (printData.orderInfoCode !== null) {
			title += `[${printData.orderInfoCode}]`
		}
		title += `${printData?.projectName}`
		const firstTitle = title.slice(0, 255)
		setDocumentTitle(firstTitle)
	}, [contentRef.current, printData.commodityList])

	const reactToPrintFn = useReactToPrint({
		contentRef,
		documentTitle,
		onAfterPrint: () => {
			colseModal()
		}
	})
	//  关闭弹窗
	const colseModal = useMemoizedFn(() => {
		onClose()
	})
	return (
		<Modal
			open={visible}
			width={A4WidthPixels + 100}
			title="预览"
			footer={[
				<Space>
					<Button onClick={colseModal}>取消</Button>
					<Button type="primary" onClick={() => reactToPrintFn()}>
						打印并保存为pdf文件
					</Button>
				</Space>
			]}
			onCancel={colseModal}
			destroyOnClose
		>
			<ScrollBar style={{ height: '600px'}}>
				<Spin spinning={loading}>
					<div
						ref={contentRef}
						style={{
							padding: 10,
							width: A4WidthPixels
						}}
					>
						<div className={modules['print-modal']}>
							<div className={modules['print-header']}>
								<span style={{ justifyContent: 'left', width: '45%' }}>
									<img src={greePrintPic} />
								</span>
								<span style={{ justifyContent: 'center' }}>设备制作购置协议</span>
							</div>
							<div className={modules['print-content']}>
								<h2 style={{ fontWeight: 'bold', fontSize: 18 }}>附件二</h2>
								<div style={{ display: 'flex', justifyContent: 'center' }}>
									<h2 style={{ fontWeight: 'bold', fontSize: 18 }}>设备制作购置协议附件二</h2>
								</div>
								<div style={{ textAlign: 'right', paddingRight: 30 }}>
									<h4>
										合同编号：
										<span style={{ textDecoration: 'underline' }}>{printData?.contractNo}</span>
									</h4>
									<h4>
										项目登录编号：
										<span style={{ textDecoration: 'underline' }}>{printData?.projectCode}</span>
									</h4>
									<h4>
										项目名称：
										<span style={{ textDecoration: 'underline' }}>{printData?.projectName}</span>
									</h4>
								</div>
								<h4>一、乙方为甲方制作的设备及设备明细如下：</h4>
								{/* 分页表格 */}
								{/* {isHandel ? (
									<>
										{dataChunks.map((chunk, chunkIndex) => {
											const mergeInfo = generateMergeInfo(chunk)
											return (
												<div
													key={chunkIndex}
													style={{
														pageBreakBefore: chunkIndex === 0 ? 'auto' : 'always',
														marginTop: chunkIndex === 0 ? 30 : 60
													}}
												>
													<table
														style={{
															tableLayout: 'fixed',
															width: '100%',
															borderCollapse: 'collapse',
															border: '1px solid #ccc'
														}}
													>
														<thead>
															<tr>
																{headerData.map(header => (
																	<th
																		key={header.title}
																		style={{
																			border: '1px solid #ccc',
																			padding: 8,
																			textAlign: 'center',
																			fontSize: 12
																		}}
																	>
																		{header.dataIndex}
																	</th>
																))}
															</tr>
														</thead>
														<tbody>
															{chunk.map((item, rowIndex) => (
																<tr
																	key={item.commodityId}
																	style={{ pageBreakInside: 'avoid' }}
																>
																	{headerData.map(header => {
																		// 处理固定合并列
																		if (header.title === STATIC_MERGE_COL) {
																			return rowIndex === 0 ? (
																				<td
																					key={header.title}
																					rowSpan={chunk.length}
																					style={{
																						border: '1px solid #ccc',
																						padding: 8,
																						textAlign: 'center',
																						verticalAlign: 'middle',
																						fontSize: 12
																					}}
																				>
																					{item[header.title] || ''}
																				</td>
																			) : null
																		}

																		// 处理动态合并列
																		if (DYNAMIC_MERGE_COLS.includes(header.title)) {
																			const colIndex = DYNAMIC_MERGE_COLS.indexOf(
																				header.title
																			)
																			const info = mergeInfo[rowIndex][colIndex]

																			// console.log(info.rowSpan, '-info.rowSpan--')
																			return info.rowSpan > 0 ? (
																				<td
																					key={header.title}
																					rowSpan={info.rowSpan}
																					style={{
																						border: '1px solid #ccc',
																						padding: 8,
																						textAlign: 'center',
																						verticalAlign: 'middle',
																						fontSize: 12
																					}}
																				>
																					{info.value || ''}
																				</td>
																			) : null
																		}

																		// 普通列
																		return (
																			<td
																				key={header.title}
																				style={{
																					border: '1px solid #ccc',
																					padding: 8,
																					textAlign: 'center',
																					fontSize: 12
																				}}
																			>
																				{item[header.title] || ''}
																			</td>
																		)
																	})}
																</tr>
															))}
														</tbody>
													</table>
												</div>
											)
										})}
									</>
								) : ( */}
								<>
									{dataChunks.map((chunk, chunkIndex) => (
										<div
											key={chunkIndex}
											style={{
												pageBreakBefore: chunkIndex === 0 ? 'auto' : 'always',
												marginTop: chunkIndex === 0 ? 30 : 60
											}}
										>
											<table
												style={{
													tableLayout: 'fixed',
													border: '1px solid #ccc',
													borderCollapse: 'collapse',
													width: '100%',
													marginTop: chunkIndex == 0 ? 30 : 80
												}}
											>
												<thead>
													<tr>
														{headerData.map(v => (
															<th
																key={v.title}
																style={{
																	wordBreak: 'break-word',
																	textAlign: 'center',
																	border: '1px solid #ccc'
																}}
															>
																{v.dataIndex}
															</th>
														))}
													</tr>
												</thead>
												<tbody>
													{chunk?.map((item: ICommodityList, rowIndex) =>
														// 最后一行展示合计
														!(
															chunkIndex === dataChunks.length - 1 &&
															rowIndex === chunk.length - 1
														) ? (
															<tr
																key={item.commodityId}
																style={{ pageBreakInside: 'avoid' }}
															>
																{headerData.map(header => {
																	// 需要合并的三列（1,2,3）
																	if (
																		[
																			'orderInfoCode'
																			// 'priceApplicationPriceCode',
																			// 'deviceName'
																		].includes(header.title)
																	) {
																		if (rowIndex === 0) {
																			return (
																				<td
																					key={header.title}
																					rowSpan={
																						chunkIndex ==
																						dataChunks.length - 1
																							? chunk?.length - 1
																							: chunk?.length
																					}
																					style={{
																						wordBreak: 'break-word',
																						textAlign: 'center',
																						verticalAlign: 'middle',
																						border: '1px solid #ccc'
																					}}
																				>
																					{item[header.title] || ''}
																				</td>
																			)
																		} else {
																			return null // 其他行不渲染
																		}
																	} else {
																		// 设备型号列正常渲染
																		return (
																			<td
																				style={{
																					wordBreak: 'break-word',
																					textAlign: 'center',
																					border: '1px solid #ccc'
																				}}
																				key={header.title}
																			>
																				{item[header.title] ?? ''}
																			</td>
																		)
																	}
																})}
															</tr>
														) : (
															<tr
																key={`summary-${chunkIndex}`}
																style={{ pageBreakInside: 'avoid', fontWeight: 'bold' }}
															>
																{/* 合并前7列 */}
																<td
																	colSpan={7}
																	style={{
																		wordBreak: 'break-word',
																		textAlign: 'center',
																		border: '1px solid #ccc',
																		padding: 8,
																		fontWeight: 'bold'
																	}}
																>
																	合计
																</td>
																{headerData.slice(7).map((header, colIndex) => {
																	// 第8列和第9列（索引7和8）如果有值则计算合计值
																	return (
																		<td
																			key={`summary-${header.title}`}
																			style={{
																				wordBreak: 'break-word',
																				textAlign: 'center',
																				border: '1px solid #ccc',
																				fontWeight: 'bold'
																			}}
																		>
																			{item[header.title]}
																		</td>
																	)
																})}
															</tr>
														)
													)}
												</tbody>
											</table>
										</div>
									))}
								</>
								{/* )} */}
							</div>
							<div style={{ height: 10 }}></div>
							<table
								style={{
									tableLayout: 'fixed',
									borderCollapse: 'collapse',
									width: '100%',
									marginBottom: 10,
									borderSpacing: 0
								}}
							>
								<thead>
									<tr>
										{headerData.map(v => (
											<th
												key={v.title}
												style={{
													wordBreak: 'break-word',
													textAlign: 'center',
													height: 80
												}}
											></th>
										))}
									</tr>
								</thead>
								<tr>
									<th colSpan={12}>
										<h4 className={modules['print-txt']}>
											二、设备运达地点：
											<span style={{ textDecoration: 'underline' }}>
												{printData?.equipmentDeliveryAddress?.provinceName}
												{printData?.equipmentDeliveryAddress?.cityName}
												{printData?.equipmentDeliveryAddress?.areaName}
												{printData?.equipmentDeliveryAddress?.townName}
												{printData?.equipmentDeliveryAddress?.detailedAddress}
											</span>
										</h4>
									</th>
								</tr>
								<tr>
									<th colSpan={12}>
										<h4 className={modules['print-txt']}>
											三、工期或设备运达时间：
											<span style={{ textDecoration: 'underline' }}>
												{printData?.equipmentDeliveryDate
													? dayjs(printData?.equipmentDeliveryDate).format('YYYY年MM月DD日')
													: ''}
											</span>
										</h4>
									</th>
								</tr>
								<tr>
									<th colSpan={12}>
										<h4 className={modules['print-txt']}>
											运输方式为：在满足甲方工期要求的前提下，由乙方自行选择。
										</h4>
										<div style={{ height: 20 }}></div>
									</th>
								</tr>
								<tr>
									<th colSpan={6}>
										<h4 className={modules['print-txt']}>
											甲方：珠海格力电器股份有限公司香洲分公司
										</h4>
									</th>
									<th colSpan={6}>
										<h4 className={modules['print-txt']}>乙方：浙江盾安机电科技有限公司</h4>
									</th>
								</tr>
								<tr>
									<th colSpan={6}>
										<h4 className={modules['print-txt']}>
											订单确认人：
											{printData?.orderConfirmPersonList
												? handelPersion(printData?.orderConfirmPersonList)
												: '待审批'}
										</h4>
									</th>
									<th colSpan={6}>
										<h4 className={modules['print-txt']}>
											评审人：
											{printData?.reviewPersonList
												? handelPersion(printData?.reviewPersonList)
												: '待审批'}
										</h4>
									</th>
								</tr>
								<tr>
									<th colSpan={6}>
										<h4 className={modules['print-txt']}>
											价格确认人：
											{printData?.priceConfirmPersonList
												? handelPersion(printData?.priceConfirmPersonList)
												: '待审批'}
										</h4>
									</th>
									<th colSpan={6}>
										{/* <h4 className={modules['print-txt']}>时间：</h4> */}
									</th>
								</tr>
								<tr>
									<th colSpan={6}>
										{/* <h4 className={modules['print-txt']}>时间：</h4> */}
									</th>
									<th colSpan={6}>
										<h4 className={modules['print-txt']}>（加盖公章）</h4>
									</th>
								</tr>

								<tr>
									<th colSpan={6}>
										<h4 className={modules['print-txt']}>[本页以下空白]</h4>
									</th>
								</tr>
							</table>
						</div>
					</div>
				</Spin>
			</ScrollBar>
		</Modal>
	)
}

export default Index
