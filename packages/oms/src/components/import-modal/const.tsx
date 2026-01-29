import { downloadFileFromStream } from "@/utils/common"
import { Button, Table, Typography } from '@shared/deps/antd'
import { DownloadOutlined } from '@ant-design/icons'
import { IResponseData } from '@/interface/api'
import {File} from './interface'
import dayjs from "@shared/deps/dayjs"

export const TxtContent = (downloadFailedFile: (params: object) => Promise<IResponseData<any>>, file: File, downloadFailedFileName?: string) => {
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
							downloadFileFromStream(data, downloadFailedFileName? `${downloadFailedFileName}-${dayjs().format('YYYY-MM-DD')}.xlsx` : name)
						})
					}
					}
				>
					<DownloadOutlined /> 下载失败原因说明
				</Button>
			)}
		</>
	)
}

export const DbCheckContent = (list: any, columns: any) => {
    return <>
        <div>可导入记录信息复核：</div>
        <Table
        dataSource={list}
        columns={columns}
        rowKey={record => JSON.stringify(record)}
        scroll={{ y: 300 }}
        style={{ margin: 0 }}
        pagination={{
            showQuickJumper: true,
            showSizeChanger: true,
            total: list.length,
            showTotal: () => `共 ${list.length} 条记录`,
            pageSizeOptions: [10, 20, 30, 50, 100, 500]
        }}
    />
        </>
}