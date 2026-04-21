import { useEffect, useState } from '@shared/deps/react'
import { useSetState } from '@shared/deps/ahooks'
import { DownloadOutlined, QuestionCircleOutlined } from '@ant-design/icons'
import { FormDatas, FormDatasColumns } from '../common'
import { getOrderLinkOppty, downloadOrderLinkOpptyFile } from '@/api/order/detail'
import { downLoadFileFromID, downloadFileFromUrl, showFileStringByLength, showStringByLength } from '@/utils/common'
import NoData from '@/components/no-data'
import { useBoolean } from '@/hooks'
import { Spin, Tooltip, Typography } from '@shared/deps/antd'
import PrintModal from '../print-modal'
import FileShow from '@/components/file-show'
import TitleBar from '@/components/title-bar'
import { PARTICIPATIONMODEMAP } from '@shared/src/views/consult/consult-order/futures/config'
import { contractColumns, handleContractData } from '@shared/src/views/order/config'

type props = {
	id: number
	detail: any
}
export default function index(props: props) {
	const { id, detail } = props
	console.log('detail', detail)

	const [oppData, setOppData] = useSetState<any>({})
	const [loading, onLoading] = useBoolean(false)
	const [printVisible, setPrintVisible] = useState(false)

	useEffect(() => {
		if (id) {
			init()
		}
	}, [id])
	const init = () => {
		onLoading.on()
		getOrderLinkOppty(id)
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
					const newData = { ...data, ...handleContractData(data) }
					setOppData(newData)
					onLoading.off()
				}
			})
			.finally(() => {
				onLoading.off()
			})
	}
	const getShowByValue = (value: string, fileType: string) => {
		return value ? (
			<span style={{ backgroundColor: '#f5f4fb', padding: '2px 6px' }}>
				{showFileStringByLength(value, 12)}
				<span
					style={{ marginLeft: ' 6px', color: '#503fa6' }}
					onClick={() =>
						downLoadFileFromID(
							{ fileName: value, fileType, orderId: props?.id },
							value,
							downloadOrderLinkOpptyFile
						)
					}
				>
					<DownloadOutlined />
				</span>
			</span>
		) : (
			'/'
		)
	}
	const oppColumns: FormDatasColumns = [
		{
			value: 'opptyInfoName',
			label: '关联商机：',
			span: 8,
			render: (value: string) => {
				return showStringByLength(value, 12)
			}
		},
		{
			value: 'projectCode',
			label: '项目编号：',
			span: 8,
			render: (value: string) => {
				return <span>{value}</span>
			}
		},
		{
			value: 'projectName',
			label: '项目名称：',
			span: 8,
			render: (value: string) => value ?? void 0
		},
		{
			value: 'participationMode',
			label: '总部参与方式：',
			span: 8,
			render: (value: number) => (value ? PARTICIPATIONMODEMAP?.[value]?.label : void 0)
		},
		{
			value: 'executiveSubjectName',
			label: '执行单位：',
			span: 8,
			render: (value: string) => value ?? void 0
		},
		{
			value: 'executiveSubjectContactName',
			label: '执行单位联系人：',
			span: 8,
			render: (value: string) => value ?? void 0
		},
		{
			value: 'executiveSubjectContactNo',
			label: '联系人手机号：',
			span: 8,
			render: (value: string) => value ?? void 0
		},
		{
			value: 'isBidding',
			label: '是否需要招投标：',
			span: 12,
			render: (value: boolean) => {
				return <span>{value ? '是' : '否'}</span>
			}
		},
		...(detail?.orderType == 4
			? [
					{
						value: 'provinceName',
						label: '项目地址：',
						span: 8,
						render: (val: any) => {
							return oppData?.provinceName ? (
								<>
									{oppData?.provinceName}
									{oppData?.cityName}
									{oppData?.areaName}
									{oppData?.downtownName}
									{oppData?.detailAddress}
								</>
							) : (
								void 0
							)
						}
					}
			  ]
			: [])
	]
	const otherDataColumns: FormDatasColumns = [
		...contractColumns.slice(0, 1),
		...(detail?.orderType == 2 || detail?.orderType == 4
			? [
					...(oppData?.isBidding && detail?.orderType == 2
						? [
								{
									value: 'biddingFile',
									label: '解读函：',
									span: 8,
									render: (value: string) => getShowByValue(value, 'bidding_file')
								}
						  ]
						: []),
					{
						value: 'nonStandardFile',
						label: '非标说明函：',
						span: 8,
						render: (value: string) => getShowByValue(value, 'non_standard_file')
					},
					...(detail?.orderType == 2
						? [
								// {
								// 	value: 'selectionReport',
								// 	label: '选型报告：',
								// 	span: 8,
								// 	render: (value: string) => getShowByValue(value, 'selection_report')
								// },
								// {
								// 	value: 'drawingFile',
								// 	label: '图纸：',
								// 	span: 8,
								// 	render: (value: string) => getShowByValue(value, 'drawing_file')
								// },
								{
									value: 'nonStandardUnscrambleFile',
									label: '非标解读函：',
									span: 8,
									render: (value: any) => {
										return value ? (
											<FileShow
												showNum={1}
												file={JSON.parse(value)?.map((v: { fileName: any; fileUrl: any }) => ({
													...v,
													name: v.fileName,
													src: v.fileUrl
												}))}
											></FileShow>
										) : (
											'待上传'
										)
									}
								}
						  ]
						: []),
					{
						value: 'isFactoryTestReport',
						label: '出厂检测报告：',
						span: 8,
						render: (value: boolean) => {
							return <span>{value ? '需要' : '不需要'}</span>
						}
					},
					...(oppData?.isFactoryTestReport
						? [
								{
									value: 'reportContentSpecialRequest',
									label: '报告内容特殊要求：',
									span: 8,
									render: (value: string) => getShowByValue(value, 'report_content_special_request')
								}
						  ]
						: []),
					...(detail?.orderType == 4
						? [
								{
									value: 'equipmentDeliveryAddress',
									label: '设备运达地点：',
									span: 24,
									render: (value: any) => {
										return (
											<>
												{value?.provinceName}
												{value?.cityName}
												{value?.areaName}
												{value?.townName}
												{value?.detailedAddress}
											</>
										)
									}
								}
						  ]
						: [])
			  ]
			: []),
		{
			value: 'pickupMerchantName',
			label: '提货商家：',
			span: 8
		}
	]
	
	return (
		<>
			{loading ? (
				<div style={{ width: '100%', textAlign: 'center', marginTop: '80px' }}>
					<Spin size="large" />
				</div>
			) : Object.values(oppData)?.findIndex(v => v) > -1 ? (
				<>
					{oppData?.id && (
						<>
							<TitleBar label={'项目信息'}></TitleBar>
							<FormDatas columns={oppColumns} datas={oppData} />
						</>
					)}
					{oppData?.orderLinkContractDTO?.id && (
						<>
							<TitleBar label="合同信息"></TitleBar>
							<FormDatas columns={contractColumns.slice(1)} datas={oppData} />
						</>
					)}
					<TitleBar label={'其他信息'}></TitleBar>
					<FormDatas columns={otherDataColumns} datas={oppData} />
					{printVisible && (
						<PrintModal visible={printVisible} orderId={id} onClose={() => setPrintVisible(false)} />
					)}
				</>
			) : (
				<NoData style={{ height: '400px' }}></NoData>
			)}
		</>
	)
}
