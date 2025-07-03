import { useState, useEffect, useRef } from '@shared/deps/react'
import { Modal, Button, Descriptions, Col, Row, Table, Input } from '@shared/deps/antd'
import TitleBar from '@/components/title-bar'
import { DownloadOutlined } from '@ant-design/icons'
import { getCommodityCustom, downloadByFileId } from '@/api/home'
import { downLoadFileFromID } from '@/utils/common'
import type { ColumnsType } from '@shared/deps/antd'

interface Props {
	id: number
	open: boolean
	close: () => void
	commodityCode: string
	commodityModel: string
}

interface CommodityCustom {
	isUserCustomization: number // 是否用户自定义，0-否，1-是
	quotationPriceListId: number // 价格清单id
	userCustomizationContent: string // 用户自定义定制内容
	// 报价单价格清单定制信息VO
	infoVO: {
		deliveryPeriod: number // 供货期(天)
		detail: string // 详细描述
		id: number // 主键
		instruction: string // 非标点说明
		name: string // 非标点名称
		nonstandardPointItemId: number // 非标点信息表id
		quotationPriceListCustomIdL: number // 价格清单定制id
	}[]
	// 	相关附件
	relatedFileList: {
		classification: number // 分类，数据字典dict_code为finance_file_classification的枚举值
		id: number // 主键
		name: string // 原始文件名称
		source: number // 文件来源，数据字典dict_code为finance_file_source的枚举值
		sourceId: number // 来源ID，根据文件来源source确定含义
		type: number // 文件类型，数据字典dict_code为finance_file_type的枚举值
	}[]
}

interface Columns {
	deliveryPeriod: number // 供货期(天)
	detail: string // 详细描述
	id: number // 主键
	instruction: string // 非标点说明
	name: string // 非标点名称
}

export default (props: Props) => {
	const { id, open = true, close, commodityModel, commodityCode } = props
	const [commodityCustomInfo, setCommodityCustomInfo] = useState<CommodityCustom>()
	// 根据价格清单id查询商品定制要求
	const _getCommodityCustom = async () => {
		try {
			const res: { data: CommodityCustom } = await getCommodityCustom({ id })
			setCommodityCustomInfo(res.data)
		} catch (err) {
			console.log('err', err)
		}
	}
	useEffect(() => {
		_getCommodityCustom()
	}, [id])
	const Footer = (
		<Button type="primary" onClick={close}>
			关闭
		</Button>
	)
	const FileList = (
		<div style={{ display: 'flex', alignItems: 'center' }}>
			{commodityCustomInfo?.relatedFileList ? (
				commodityCustomInfo?.relatedFileList.map(item => {
					return (
						<div
							style={{
								height: '22px',
								background: '#edebf6',
								borderRadius: '2px',
								fontSize: '12px',
								display: 'flex',
								alignItems: 'baseline',
								padding: '2px 4px',
								cursor: 'pointer'
							}}
							onClick={() => downLoadFileFromID({ fileId: item.id }, item.name, downloadByFileId)}
						>
							<div style={{ color: '#333' }}>{item.name}</div>
							<DownloadOutlined />
						</div>
					)
				})
			) : (
				<></>
			)}
		</div>
	)
	const columns: ColumnsType<Columns> = [
		{
			title: '序号',
			render: (text, record, index) => <>{index + 1}</>
		},
		{
			title: '非标点',
			dataIndex: 'name'
		},
		{
			title: '非标点说明',
			dataIndex: 'instruction'
		},
		{
			title: '供货期',
			dataIndex: 'deliveryPeriod',
			render: (text: number) => <>{text}天</>
		},
		{
			title: '详细描述',
			dataIndex: 'detail'
		}
	]
	return (
		<Modal width={1200} title="定制要求" onCancel={close} open={open} footer={Footer}>
			<TitleBar label="参考机型" />
			<Descriptions>
				<Descriptions.Item label="型号">{commodityModel}</Descriptions.Item>
				<Descriptions.Item label="编码">{commodityCode}</Descriptions.Item>
			</Descriptions>
			<TitleBar label="定制要求" />
			{commodityCustomInfo?.isUserCustomization ? (
				<Descriptions>
					<Descriptions.Item span={3} label="自定义">
						是
					</Descriptions.Item>
					<Descriptions.Item span={3} label="详细描述">
						{commodityCustomInfo.userCustomizationContent}
					</Descriptions.Item>
				</Descriptions>
			) : (
				<Table columns={columns} rowKey={record => record.id} dataSource={commodityCustomInfo?.infoVO} />
			)}
			<Descriptions>
				<Descriptions.Item span={3} label="附件">
					{FileList}
				</Descriptions.Item>
			</Descriptions>
		</Modal>
	)
}
