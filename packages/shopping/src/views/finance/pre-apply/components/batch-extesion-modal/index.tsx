import React, { useEffect, useMemo, useState } from '@shared/deps/react'
import { Modal, Button, Space, Input, Table, Radio, Select, Form } from '@shared/deps/antd'
import modules from './index.module.scss'
import { cx } from '@shared/deps'
import { inputLimitedReg, isImage, showStringByLength } from '@/utils/common'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import InlineUpload from '@/components/form-render/widgets/inline-upload'
import { getFileCustomName, ModalTypeEnum } from '../const'
import { getContractInfoByProjectIds } from '@/api/finance/price-apply'
import { getPreApplySupplementaryContractList, extensionApplicatiobatchCreate } from '@/api/finance/apply-extension'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { modalDataType } from '../interface'
import OperateModal from '../operate-modal'
import { dict } from '../extension-drawer/const'

interface props {
	num: number
	visible: boolean
	priceList: any
	onClose: Function
}

const BatchExtensionModal = (props: props) => {
	const [form] = Form.useForm()

	const { num, visible, priceList, onClose } = props
	const [recordParams, setRecordParams] = useState<{
		idList: number[]
		priceList: { [key: number]: { code: string; sceneType: number; priceCode: string } }
	}>({
		idList: [],
		priceList: {}
	})
	const [valueInputTextArea, setValueInputTextArea] = useState<{ value: string; error: string }>({
		value: '',
		error: ''
	})
	const [tableData, setTableData] = useState<any[]>([])

	const [modalData, setModalData] = useSetState<modalDataType>({
		visible: false,
		operateType: '',
		id: 0,
		failData: { title: '', msg: '', warningMsg: '' }
	})

	const [loading, setLoading] = useState(false)

	const tabColumnsResult = [
		{
			title: '价格单号',
			dataIndex: 'code'
		},
		{
			title: '价格编号',
			dataIndex: 'priceCode'
		},
		{
			title: '场景类型',
			dataIndex: 'sceneType',
			render: (text: number, record: any) => dict?.finance_forecast_quotation_scene_type?.[text]
		},
		{
			title: '失败原因',
			dataIndex: 'failReason'
		}
	]
	const setTableDatas = useMemoizedFn((record: { key: string }, index: string, val: any) => {
		const List = tableData?.map(i => {
			if (record.key === i.key) {
				form.setFieldsValue({ [i.key]: { [index]: val } })
				return {
					...i,
					[index]: val,
					[`${index}Error`]: ''
				}
			} else {
				return i
			}
		})
		setTableData(List)
	})

	const onSubmit = useMemoizedFn(() => {
		setLoading(true)
		const idList: number[] = []
		const forecastQuotationInfoList: any = []
		let isOk = true
		if (!valueInputTextArea.value) {
			setValueInputTextArea({ value: valueInputTextArea.value, error: '请输入申请原因' })
			setLoading(false)
			return
		}
		setTableData(
			tableData?.map(i => {
				forecastQuotationInfoList.push({
					forecastQuotationId: i.forecastQuotationId,
					supplementaryContractOption: i.consultInfoOption,
					contractId: i.consultInfoOption === 1 ? i.consultInfoSelect : null,
					contractFile:
						i.consultInfoOption === 2
							? {
									...i.consultInfoFile,
									ossUrl: i.consultInfoFile?.src,
									type: i.consultInfoFile?.name ? (isImage(i.consultInfoFile?.name ?? '') ? 1 : 2) : 1
							  }
							: null
				})
				if (recordParams.idList?.includes(i.forecastQuotationId)) {
					idList.push(i.forecastQuotationId)
				}
				if (i.consultInfoOption === 1 && !i.consultInfoSelect) {
					isOk = false
					return { ...i, consultInfoSelectError: '请选择合同' }
				} else if (i.consultInfoOption === 2 && !i.consultInfoFile) {
					isOk = false
					return { ...i, consultInfoFileError: '请上传文件' }
				} else {
					return i
				}
			})
		)
		if (!isOk) {
			setLoading(false)
			return
		}
		const noContract: { forecastQuotationId: number }[] = []
		recordParams.idList?.map((i: number) => {
			if (!idList.includes(i)) {
				noContract.push({ forecastQuotationId: i })
			}
		})
		const addPriceParams = noContract.concat(forecastQuotationInfoList)?.map(i => {
			const addParams = recordParams.priceList?.[i.forecastQuotationId] ?? {}
			return {
				...i,
				...addParams
			}
		})
		extensionApplicatiobatchCreate({
			applicationReason: valueInputTextArea.value,
			forecastQuotationInfoList: addPriceParams
		})
			.then(res => {
				const { successNum, failNum, failInfos } = res.data
				setModalData({
					visible: true,
					operateType: ModalTypeEnum.RESULT,
					loading: false,
					failData: {
						title: '批量操作结果',
						Successes: successNum ?? 0,
						Failures: failNum ?? 0,
						tableContent:
							failNum > 0 ? (
								<Table
									columns={tabColumnsResult}
									dataSource={failInfos ?? []}
									rowKey="id"
									pagination={false}
								></Table>
							) : (
								<></>
							)
					}
				})
				setLoading(false)
				onClose()
			})
			.catch(err => {
				if (err.response?.data?.popupType == 2 || err.popupType == 2) {
					setModalData({
						visible: true,
						loading: false,
						operateType: ModalTypeEnum.OPERATE_FAIL_TABLE,
						failData: {
							type: '操作',
							title: '提交延期申请',
							msg: err.response?.data?.msg || err?.msg
						}
					})
					setLoading(false)
					onClose()
				}
			})
	})

	const footer = useMemo(
		() => (
			<Space>
				<Button
					onClick={() => {
						onClose()
						setLoading(false)
					}}
					ghost
					type="primary"
				>
					取消
				</Button>
				<Button type="primary" loading={loading} onClick={() => onSubmit()}>
					批量提交
				</Button>
			</Space>
		),
		[loading]
	)

	const tableCloums = [
		{
			title: '序号',
			width: 70,
			render: (text: string, record: any, index: number) => index + 1
		},
		{
			title: '价格编号',
			dataIndex: 'priceCode'
		},
		{
			title: '项目编号',
			dataIndex: 'projectCode'
		},
		{
			title: '项目名称',
			dataIndex: 'projectName',
			render: (text: string) => showStringByLength(text, 12)
		},
		{
			title: '补充合同',
			width: 320,
			dataIndex: 'consultInfo',
			render: (text: string, record: any) => {
				const divs = (
					<>
						<Radio.Group
							value={record?.consultInfoOption}
							options={[
								{ value: 1, label: '关联合同' },
								{ value: 2, label: '手动上传' }
							]}
							onChange={val => {
								setTableDatas(record, 'consultInfoOption', val?.target?.value)
							}}
						></Radio.Group>
						{record?.consultInfoOption === 1 ? (
							<>
								<Select
									value={record?.consultInfoSelect}
									style={{ width: '100%' }}
									placeholder="请选择"
									onChange={val => {
										setTableDatas(record, 'consultInfoSelect', val)
									}}
									options={record.options ?? []}
								></Select>
								{record?.consultInfoSelectError && record?.consultInfoOption === 1 ? (
									<span style={{ color: '#ff5f67' }}>{record.consultInfoSelectError}</span>
								) : null}
							</>
						) : record?.consultInfoOption === 2 ? (
							<div className={modules.expandedTableUpload}>
								<InlineUpload
									accept={'.7z,.zip,.rar,.doc,.docx,.pdf,.xls,.xlsx,.csv,.ppt,.png,.jpg'}
									singleMaxSize={10}
									maxNum={1}
									upName={'上传文件'}
									singleDocumentMaxSize={100}
									allMaxSize={100}
									value={record?.consultInfoFile ? [record?.consultInfoFile] : undefined}
									isTiled
									addons={{
										dataPath: 'consultInfoFile',
										setValues: val => {
											setTableDatas(record, 'consultInfoFile', {
												...val.consultInfoFile[0],
												customName: getFileCustomName(val.consultInfoFile[0]?.name)
											})
										},
										setValueByPath: val => {
											setTableDatas(record, 'consultInfoFile', undefined)
										},
										...({} as any)
									}}
								/>
							</div>
						) : null}
						{record?.consultInfoFileError && record?.consultInfoOption === 2 ? (
							<span style={{ color: '#ff5f67' }}>{record.consultInfoFileError}</span>
						) : null}
					</>
				)
				return divs
			}
		}
	]

	useEffect(() => {
		if (visible) {
			const idList: number[] = []
			const recordList: { [key: number]: { code: string; sceneType: number; priceCode: string } } = {}
			priceList?.map((i: any) => {
				idList.push(i.id)
				recordList[i.id] = { code: i.code, priceCode: i.priceCode, sceneType: i.sceneType }
			})
			setRecordParams({
				idList: idList,
				priceList: recordList
			})
			getPreApplySupplementaryContractList(idList).then(async (res: any) => {
				const list: any = []
				const lists: any = {}
				const projectIdList: number[] = []
				const projectContractList: { [key: number]: { value: number; label: string }[] } = {}
				res.data?.map((i: { forecastQuotationId: number; projectId: number }) => {
					const newI = {
						...i,
						key: i.forecastQuotationId
						// consultInfoOption: 2,
					}
					projectIdList.push(i.projectId)
					list.push(newI)
					lists[i.forecastQuotationId] = newI
				})
				await getContractInfoByProjectIds([...new Set(projectIdList)]).then(({ data }) => {
					data?.map(
						(i: { projectId: number; contractInfoVOList: { contractName: string; id: number }[] }) => {
							projectContractList[`${i.projectId}`] = i.contractInfoVOList?.map(e => {
								return {
									value: e.id,
									label: e.contractName
								}
							})
						}
					)
					setTableData(
						list?.map((i: { projectId: number }) => {
							return {
								...i,
								options: projectContractList[`${i.projectId}`]
							}
						})
					)
				})
			})
		} else {
			setValueInputTextArea({ value: '', error: '' })
			setTableData([])
			setRecordParams({ idList: [], priceList: {} })
		}
	}, [visible])
	return (
		<>
			<Modal
				title={<span style={{ fontWeight: 600 }}>批量-提交</span>}
				open={visible}
				forceRender={true}
				closable
				width={tableData?.length > 0 ? 850 : 500}
				onCancel={() => {
					// reset()
					setLoading(false)
					onClose()
				}}
				footer={footer}
				className={modules['upload-modal']}
			>
				<div style={{ paddingLeft: '30px' }}>
					<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
						<div style={{ color: '#9D9D9D', lineHeight: '28px' }}>
							已选 <span style={{ color: '#503FA6', fontWeight: 'bold' }}>{num}</span> 项
						</div>
					</div>
					<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start' }}>
						<div style={{ fontWeight: 600, fontSize: 15 }}>批量延期申请</div>
					</div>
					<div style={{ fontSize: 13, lineHeight: '28px' }}>已勾选预报单，将以以下原因发起延期申请</div>
					<div
						style={{
							color: '#FF5F67',
							position: 'relative',
							left: '-24px',
							lineHeight: '28px',
							marginBottom: '16px'
						}}
					>
						<ExclamationCircleOutlined
							style={{
								color: '#FF5F67',
								margin: '0 5px'
							}}
						/>
						请确认，是否继续？
					</div>
				</div>
				<div style={{ fontSize: 15, marginBottom: '16px' }}>
					<div
						style={{
							fontWeight: 600,
							color: '#9D9D9D',
							width: '100px',
							textAlign: 'end',
							display: 'inline-block'
						}}
					>
						{`延期时间(天):`}
					</div>
					{` 60`}
				</div>
				<div style={{ marginBottom: '32px' }}>
					<div className={modules.extensionClass_disF}>
						<div className={cx(modules.extensionClass_after, modules.extensionClass_spot)}>申请原因</div>
						<Input.TextArea
							style={{ width: 'calc(100% - 100px)', minHeight: '50px' }}
							placeholder="请输入申请原因（800字符内）"
							value={valueInputTextArea.value}
							status={valueInputTextArea.error ? 'error' : undefined}
							maxLength={800}
							showCount
							onChange={(e: any) => {
								let err = ''
								if (e.target.value && inputLimitedReg(7).test(e.target.value)) {
									err = '支持中英文、数字、特殊符号及标点符号'
								}
								setValueInputTextArea({
									value: e.target.value,
									error: err ? err : e.target.value?.length === 0 ? '请输入申请原因' : ''
								})
							}}
						/>
					</div>
					{valueInputTextArea.error && (
						<div style={{ marginLeft: '100px', color: '#ff4d4f' }}>{valueInputTextArea.error}</div>
					)}
				</div>
				{tableData?.length > 0 ? (
					<div>
						<div style={{ lineHeight: '28px' }}>以下价格申请单需补充合同</div>
						<Table
							columns={tableCloums}
							dataSource={tableData}
							pagination={false}
							scroll={{ y: 200 }}
						></Table>
					</div>
				) : null}
			</Modal>
			{modalData.visible && (
				<OperateModal
					{...modalData}
					onClose={() => {
						setModalData({ visible: false })
						setLoading(false)
					}}
				/>
			)}
		</>
	)
}

export default BatchExtensionModal
