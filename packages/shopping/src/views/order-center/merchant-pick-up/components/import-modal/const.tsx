import { downloadFileFromStream } from "@/utils"
import { Button, Table, Typography } from '@shared/deps/antd'
import dayjs from '@shared/deps/dayjs'
import { DownloadOutlined } from '@ant-design/icons'
import { IResponseData } from '@/interface/api'
import {File} from './interface'
import type { ColumnsType } from '@shared/deps/antd'

interface Columns {
	id?: number
}

export const TxtContent = (downloadFailedFile: (params: object) => Promise<IResponseData<any>>, file: File) => {
	const columns: ColumnsType<Columns> = [
		{
			title: '序号',
			dataIndex: 'no',
			render: (value, obj, index) => index + 1
		},
		{
			title: '商家代码',
			dataIndex: 'merchantCode'
		},
		{
			title: '商家名称',
			dataIndex: 'merchantName'
		},
		{
			title: '产品系列',
			dataIndex: 'productSeries'
		},
		{
			title: '产品型号',
			dataIndex: 'productModel'
		},
		{
			title: '成品码',
			dataIndex: 'materialCode',
		},
		{
			title: '数量',
			dataIndex: 'quantity',
		},
		{
			title: '价格(元)',
			dataIndex: 'price',
		},
	]
	return (
		<>
			<p style={{ fontWeight: 700 }}>校验结果</p>
			<div>
				共有记录
				<Typography.Link style={{ fontWeight: 700 }}>{file.successNum + file.failNum}</Typography.Link>条
			</div>
			<div style={{ marginTop: '8px' }}>
				可导入记录
				<Typography.Text style={{ fontWeight: 700 }} type="success">
					{file.successNum}
				</Typography.Text>
				条
			</div>
			<p style={{ marginTop: '8px' }}>
				无法导入记录
				<Typography.Text style={{ fontWeight: 700 }} type="danger">
					{file.failNum}
				</Typography.Text>
				条
			</p>
			{file.failNum > 0 && (
				<Button
					type="primary"
					ghost
					onClick={() => {
						downloadFailedFile({ failKey: file.failKey }).then(res => {
							const { data, headers } = res
                            console.log(data)
                            const name = decodeURIComponent(headers?.['content-disposition'] ?? '').replaceAll(
								'attachment; filename=',
								''
							)
							downloadFileFromStream(data, name)
						})
					}
					}
				>
					<DownloadOutlined /> 下载失败原因说明
				</Button>
			)}
			<Table style={{ marginTop: '10px', marginRight: '60px'}} rowKey="id" columns={columns} dataSource={file.matchInfos} scroll={{ x: 1300 }}/>
		</>
	)
}
