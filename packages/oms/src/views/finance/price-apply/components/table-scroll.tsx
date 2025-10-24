import { Descriptions, List, Table } from '@shared/deps/antd'
import { useEffect, useImperativeHandle, useRef, useState } from '@shared/deps/react'
import {
	lodashToFixed,
	getTabSummary,
	visibleFieldTags,
} from './const'
import _, { isArray, isNumber, isString } from '@shared/deps/lodash'
import Style from '../style.module.scss'
import { COL_SUMMRY } from '../config'
import React, { useContext } from 'react'
import { Item } from './interface'
import { TableScrollContext } from './shoose-commodity'

const Index = () => {
	const theme = useContext(TableScrollContext)
	const { rowSelect, querySelect, state, detail, todoTask } = theme
	// console.log('刷新:', new Date().getSeconds(), ':', new Date().getMilliseconds(), '--', rowSelect[0]?.adjustPrice);
	const externalDivRef = useRef<any>(null);
	const [isSyncing, setIsSyncing] = useState(false)
	const [summaryVal, setSummaryVal] = useState<any>([])
	const [summaryWidth, setSummaryWidth] = useState(0)
	const grossMarginTitle: Record<string, { [key: string]: string }> = {
		totalPrice: { label: '申请', value: 'to_grossMarginPrice' },
		totalExecutorUnitPrice: { label: '执行方', value: 'to_grossMarginExecutorUnitPrice' },
		totalAdjustPrice: { label: '调整后', value: 'to_grossMarginAdjustPrice' },
		totalApproved: { label: '批复', value: 'to_grossMarginApproved' }
	}

	const getSummaryVal = _.debounce((Info: { value: string, width: string }[], rowList: Item[]) => {
		// console.log('数据----:', new Date().getSeconds(), ':', new Date().getMilliseconds(), '--', rowList[0]?.adjustPrice);
		if (!Info) {
			return <></>
		}
		const keyList: { val: string, index?: string }[] = []
		let showExecutorUnitPrice = false // 执行方单价
		let totalWidth = 0
		Info?.map((i, index: number) => {
			const dataIndex = COL_SUMMRY[i.value]
			totalWidth += parseInt(i.width)
			keyList.push({
				...i,
				val: dataIndex,
				// span: rowTwoSpan
			})
			if (dataIndex === 'executorUnitPrice') {
				showExecutorUnitPrice = true
			}
		})

		setSummaryWidth(totalWidth)
		// 获取合计数据
		const total: Record<string, any> = getTabSummary(
			rowList,
			querySelect,
			detail,
			showExecutorUnitPrice,
			state,
			todoTask
		)
		// 毛利率相关-配置权限
		const objectTotal: Record<string, boolean | undefined> = {
			totalPrice:
				visibleFieldTags(todoTask, 'applicationUnitPrice') &&
				visibleFieldTags(todoTask, 'executorUnitPrice') &&
				visibleFieldTags(todoTask, 'contractUnitPrice'),
			totalExecutorUnitPrice:
				visibleFieldTags(todoTask, 'executorUnitPrice') &&
				visibleFieldTags(todoTask, 'contractUnitPrice'),
			totalAdjustPrice:
				visibleFieldTags(todoTask, 'adjustPrice') &&
				visibleFieldTags(todoTask, 'executorUnitPrice') &&
				visibleFieldTags(todoTask, 'contractUnitPrice'),
			totalApproved:
				visibleFieldTags(todoTask, 'approvedUnitPrice') &&
				visibleFieldTags(todoTask, 'executorUnitPrice') &&
				visibleFieldTags(todoTask, 'contractUnitPrice')
		}
		const ele = <div
			// style={{ width: summaryWidth + 30 }}
		>
			<div
				style={{
					position: 'absolute',
					padding: '10px 16px',
					background: '#fff',
					borderRadius: '8px',
				}}
			>合计</div>
			<div>
				{keyList.map((is: { align?: 'right' | undefined; val: string, width?: number }, indexs: number) => {
					const val =
						!is.val ? (
							''
						) : isNumber(total[`to_${is.val}`]) ? (
							total[`to_${is.val}`] > 0 ? (
								lodashToFixed(total[`to_${is.val}`])
							) : (
								'--'
							)
						) : (
							total[`to_${is.val}`]
						)
					const color = [
						'adjustDifferenceApplicationUnitPrice',
						'estimatedDifferenceApplicationUnitPrice',
						'totalAdjustPriceAndPrice',
						'totalFixedUnitPriceAndPrice'
					].includes(is.val)
						? val === '--'
							? '#000000'
							: Number(val) > 0
								? '#45AF2E'
								: '#F03C3C'
						: '#000000'
					return (
						<div
							key={indexs}
							style={{ width: is.width, display: 'inline-block', padding: '10px 16px' }}
						>
							<div
								style={{ textAlign: 'right', color }}
							>
								{val}
							</div>
						</div>
					)
				})}
			</div>
			<div>
				{detail?.nature === 1 &&
					detail?.sceneType === 2 &&
					['approve'].includes(state?.type) && (
						<div>
							{keyList.map(
								(
									is: { val: string, width?: number },
									indexs: number,
								) => {
									return (
										<div
											key={indexs}
											style={{ width: is.width, display: 'inline-block', position: 'relative', padding: '10px 16px' }}
										>
											<div style={{ textAlign: 'right', color: '#9d9d9d', position: 'absolute', top: 0, right: 0, width: '200px', padding: '0px 16px' }}>
												{[
													'totalPrice',
													'totalExecutorUnitPrice',
													'totalAdjustPrice',
													'totalApproved'
												].includes(is.val ?? '') &&
													objectTotal?.[is.val ?? ''] ? (
													<span>
														<span>
															{
																grossMarginTitle[is.val ?? '']
																	?.label
															}
															毛利率：
														</span>
														<span style={{ color: '#000000' }}>
															{total[
																grossMarginTitle[is.val ?? '']
																	?.value
															] !== 'false'
																? `${total[
																grossMarginTitle[
																	is.val ?? ''
																]?.value
																]
																}%`
																: '--'}
														</span>
													</span>
												) : (
													''
												)}
											</div>
										</div>
									)
								}
							)}
						</div>
					)}
			</div>
		</div>
		setSummaryVal(ele)
	}, 300)

	useEffect(() => {
		const tableElement = document.getElementById('price_apply_tableConfig');
		if (!tableElement) return
		// 创建一个MutationObserver实例，传入回调函数
		const observer = new MutationObserver(function (mutationsList, observer) {
			const tableThead = tableElement?.querySelector('.ant-table-thead');
			if (!tableThead) return
			const ths = tableThead.querySelectorAll('th')
			const thInfos: { value: string, width: string }[] = Array.from(ths).map(th => ({
				value: th.textContent || '',
				width: th.style.width || window.getComputedStyle(th).width,
			}));
			getSummaryVal(thInfos, rowSelect)
		});

		// 配置观察选项
		const config = {
			attributes: true, // 观察属性变化
			childList: true,  // 观察子节点的添加和移除
			subtree: true     // 观察所有后代节点，而不仅仅是直接子节点
		};

		// 开始观察
		observer.observe(tableElement, config);
		return () => {
			// 停止观察
			observer.disconnect();
		};

	}, [rowSelect])


	useEffect(() => {
		const tableElement = document.getElementById('price_apply_tableConfig');
		const externalDiv = externalDivRef.current;

		const handleTableScroll = () => {
			if (isSyncing) return
			setIsSyncing(true)

			if (tableElement && externalDiv) {
				const tableBody = tableElement.querySelector('.ant-table-body');
				if (tableBody) {
					externalDiv.scrollLeft = tableBody.scrollLeft;
				}
			}

			setTimeout(() => setIsSyncing(false), 0);
		};

		const handleExternalScroll = () => {
			if (isSyncing) return;
			setIsSyncing(true);

			if (tableElement && externalDiv) {
				const tableBody = tableElement.querySelector('.ant-table-body');
				if (tableBody) {
					tableBody.scrollLeft = externalDiv.scrollLeft;
				}
			}

			setTimeout(() => setIsSyncing(false), 0);
		};

		if (tableElement) {
			const tableBody = tableElement.querySelector('.ant-table-body');
			if (tableBody) {
				tableBody.addEventListener('scroll', handleTableScroll);
			}
		}

		if (externalDiv) {
			externalDiv.addEventListener('scroll', handleExternalScroll);
		}

		return () => {
			if (tableElement) {
				const tableBody = tableElement.querySelector('.ant-table-body');
				if (tableBody) {
					tableBody.removeEventListener('scroll', handleTableScroll);
				}
			}
			if (externalDiv) {
				externalDiv.removeEventListener('scroll', handleExternalScroll);
			}
		};
	}, [rowSelect, todoTask]);

	return (
		<>
			<div
				ref={externalDivRef}
				className={Style['external-div-ref']}
			>
				<div style={{ width: summaryWidth + 30, minHeight: '30px', maxHeight: '70px' }}>
					{summaryVal}
				</div>
			</div>

		</>
	)
}
export default React.memo(Index)
