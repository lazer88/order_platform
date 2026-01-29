import { useState } from 'react'
import { getFileCustomName } from '../apply-change-approve/const'
import InlineUpload from "@/components/form-render/components/inline-upload"
import { useMemoizedFn } from 'ahooks'
import { showStringByLength } from "@/utils/common"
import { downloadLargeFile } from "../../price-apply/config"
import { message } from 'antd'
export default (({ value, supplementaryContractOption, contractName }:any) => {
    const { id, name } = value ?? {}
    const [fileDownStatus, setFileDownStatus] = useState<boolean>()
    const downloadLargeFilefn = useMemoizedFn((val: { ossUrl: string, name: string }) => {
        if (fileDownStatus) {
            setFileDownStatus(false)
            downloadLargeFile({ fileUrl: val.ossUrl, fileName: val.name })
                .finally(() => {
                    setFileDownStatus(true)
                })
        } else {
            message.warning('文件下载中，请稍后')
        }
    })
    return <div>{!supplementaryContractOption ? '--':supplementaryContractOption == 3 ?
        '已有合同' : (
            supplementaryContractOption === 1 ? <div>
                <span>合同名称: </span>
                <span> {showStringByLength(contractName ?? '', 12)}</span>
            </div> :
                <div style={{ width: '100%' }}>
                    <span>合同文件: </span>
                    <div style={{ display: 'inline-block', width: '260px' }}>
                        <InlineUpload
                            maxNum={1}
                            singleMaxSize={10}
                            singleDocumentMaxSize={100}
                            allMaxSize={100}
                            value={
                                id
                                    ? [
                                        {
                                            name: name ?? '',
                                            customName: getFileCustomName(name ?? ''),
                                            size: 0,
                                            id: id,
                                            src: ''
                                        }
                                    ]
                                    : undefined
                            }
                            downloadFileFromID={(id: number) => {
                                downloadLargeFilefn(value)
                                // financeFileDownLoad(id).then(({ data }) => {
                                // 	downloadFileFromStream(data, name ?? '')
                                // })
                            }}
                            disabled
                        />
                    </div>
                </div>)
    }</div>
})