import { ObjectMapStructure } from "@/utils/dict.handler"
import { getDictDetails } from '@/utils/common'

const keys = `finance_price_application_status,finance_price_application_scene_type,commodity_product_line_value,
    finance_price_application_extension_application_status,finance_price_application_advance_delivery_application_status,finance_price_application_extension_application_extension_mode`

const dict = await getDictDetails(keys, false, ObjectMapStructure)

enum ACTION {
    VIEW = '查看',
    APPROVE = '审批单',
    APPROVE_PROGRESS = '审批进度',
    SUBMIT = '提交',
    EDIT = '编辑',
    DELETE = '删除',
    LOOK_ESTIMATED_PRICE = '查看预估价',
    LOOK_OFFICIAL_PRICE = '查看正式价',
    EXTENSION_APPROVE = '申请延期',
    ADVANCE_SHIPMENT_APPROVE = '申请提前发货',
    PRICE_CENCEL = '取消'
}

enum EX_MODE {
    DAYS = '指定天数',
    DATE = '指定日期'
}

const downloadLargeFile = (props: { fileUrl: string; fileName: string, chunkSize?: number }) => {
    return new Promise<Partial<{}>>(async (resolve, reject) => {
        if (!props.fileUrl || !props.fileName) return console.warn('下载文件参数错误',);
        const { fileUrl, fileName, chunkSize = 10 } = props;
        const fileChunkSize = chunkSize * 1024 * 1024
        try {
            // 1. 获取文件总大小
            const headResponse = await fetch(fileUrl, { method: 'HEAD' });
            const totalSize = parseInt(headResponse.headers.get('Content-Length') || '0', 10);
            const totalChunks = Math.ceil(totalSize / fileChunkSize);

            const chunks: Blob[] = [];
            // 2. 循环下载每一个分片
            for (let chunkIndex = 0; chunkIndex < totalChunks; chunkIndex++) {
                const start = chunkIndex * fileChunkSize;
                const end = Math.min(start + fileChunkSize - 1, totalSize - 1);

                const response = await fetch(fileUrl, {
                    headers: { Range: `bytes=${start}-${end}` }, // 指定分片范围[citation:6]
                });

                if (!response.ok) throw new Error(`下载分片 ${chunkIndex} 失败`);

                const chunkBlob = await response.blob();
                chunks.push(chunkBlob);

                // 3. 更新下载进度
                console.log(` ~~ status: downloading; overallProgress : ${Math.round(((chunkIndex + 1) / totalChunks) * 100)}%; downloadedChunks: ${chunkIndex + 1}/${totalChunks}`)
            }

            // 4. 所有分片下载完成，开始合并
            console.log(" ~~ status: combining")
            const fullBlob = new Blob(chunks);
            const downloadUrl = window.URL.createObjectURL(fullBlob);

            // 5. 触发下载
            const link = document.createElement('a');
            link.href = downloadUrl;
            link.download = fileName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(downloadUrl);

            console.log(` ~~ status: completed`)
            resolve('下载完成')
        } catch (error) {
            reject('下载失败')
            console.log(` ~~ status: error`)
        }
    })
};
export { dict, ACTION, EX_MODE, downloadLargeFile }
