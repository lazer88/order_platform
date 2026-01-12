import { useRef, useState, useImperativeHandle, useEffect } from '@shared/deps/react'
import { message, Typography } from '@shared/deps/antd'
import { UploadOutlined, CloseOutlined } from '@ant-design/icons'
import modules from './inline-uploads.module.scss'
import { batchDisableOrder, batchDisableOrderContract, executeSecondClassCommodityPurchasePriceImport, importApproval, importFileForBatchEnable, importFileForBatchEnableContract, importFileForBatchExtensionSetting, importFileForBatchExtensionSettingContract, importFileForBatchOperation, importFileForBatchOperationContract, priceImportApproval } from '@/api/finance/price-apply'
import { IResponseData } from '@/interface/api'
import { operateType } from './const'
type props = {
    uploadRef?: any
    accept?: string
    max?: number
    maxFileSize?: number
    filelist?: {
        name: string
        size: number
    }[]
    setFile: Function
    getFile: Function
    style?: 'inline' | 'block'
    postName?: string
}

interface state {
    loading: boolean
    maxFileSize: number
    file?: any
    list: {
        name: string
    }[]
}


const File = ({ del, name }: { name: string; del: Function }) => {
    const fileName = name.slice(0, name.lastIndexOf('.'))
    const fileType = name.split('.').pop()
    return (
        <>
            <div className={modules['file-page']}>
                <div
                    style={{
                        width: 'fit-content',
                        maxWidth: '264px',
                        overflow: 'hidden',
                        whiteSpace: 'nowrap',
                        textOverflow: 'ellipsis'
                    }}
                >
                    {fileName}
                </div>
                <span style={{ color: '#999999' }}>.{fileType}</span>
                <div className="btn-page">
                    <CloseOutlined style={{ fontSize: '12px', color: '#666', marginLeft: 4 }} onClick={() => del()} />
                </div>
            </div>
        </>
    )
}

export default ({ accept, maxFileSize, filelist = [], setFile, getFile, postName = 'file', uploadRef }: props) => {
    const inputRef: any = useRef()
    const [state, setState] = useState<state>({ loading: false, maxFileSize: maxFileSize || 1024, list: filelist?.[0] ? [filelist?.[0]] : [], file: filelist ?? undefined })
    const onChange = (e: any) => {
        const { files } = e.target
        getFile(true)
        setFile(files)
        setState((state: state) => ({
            ...state,
            loading: true,
            list: [files[0]],
            file: files
        }))
    }

    useImperativeHandle(uploadRef, () => ({
        uploadFile
    }))

    const uploadFilePromise: Record<string, (data: object) => Promise<IResponseData<any>>> = {
        prices: priceImportApproval,
        extension: importApproval,
        approval: executeSecondClassCommodityPurchasePriceImport,
        pricesDisableOrder: batchDisableOrder,
        contractDisableOrder: batchDisableOrderContract,
        pricesEnableOrder: importFileForBatchEnable,
        contractEnableOrder: importFileForBatchEnableContract,
        pricesExtensionSetting: importFileForBatchExtensionSetting,
        contractExtensionSetting: importFileForBatchExtensionSettingContract,
        pricesDisableCommodity: importFileForBatchOperation,
        contractDisableCommodity: importFileForBatchOperationContract,
        pricesEnableCommodity: importFileForBatchOperation,
        contractEnableCommodity: importFileForBatchOperationContract,
    }

    const uploadFile = (val: string, id?: string) => {
        return new Promise((resolve, reject) => {
            if (!state.file || state.file?.length == 0) {
                message.error('请上传文件')
            }
            const files = state.file
            if (files[0].size < state.maxFileSize * 1024) {
                const formData = new FormData()
                formData.append(postName, files[0])
                if (val === 'approval' && id) {
                    formData.append('priceApplicationId', id)
                }
                if (['pricesDisableCommodity', 'contractDisableCommodity', 'pricesEnableCommodity', 'contractEnableCommodity'].includes(val)) {
                    formData.append('operateType', operateType?.[val ?? ''])

                }
                if (formData) {
                    uploadFilePromise[val ?? '']?.(formData)
                        .then((res) => {
                            message.success('上传成功')
                            resolve(res)
                        })
                        .catch(err => {
                            reject()
                            setState((state: state) => ({
                                ...state,
                                loading: false
                            }))
                        })
                }
            } else {
                reject()
                setState((state: state) => ({
                    ...state,
                    loading: false
                }))
                message.error(`超出文件大小限制, 请上传${state.maxFileSize}kb内的${accept || '文件'}`)
            }
        })
    }

    const delFile = () => {
        setState((state: state) => ({
            ...state,
            list: [],
            file: null
        }))
        inputRef.current.value = ''
        getFile(false)
        setFile({})
    }

    return (
        <div className={modules['upload']}>
            <input type="file" ref={inputRef} accept={accept} onChange={onChange} style={{ display: 'none' }} />
            <div className={modules['upload-input']}>
                {state?.list?.length ? (
                    state?.list?.map(({ name }: { name: string }, index: number) => {
                        return (
                            <li key={index}>
                                <File name={name} del={delFile} />
                            </li>
                        )
                    })
                ) : (
                    <div className={modules['upload-action']} onClick={() => inputRef.current.click()}>
                        <div>
                            <UploadOutlined style={{ fontSize: '18px', color: '#503FA6', marginRight: 8 }} />
                            <a>上传文件</a>
                        </div>
                        <Typography.Text type="secondary">支持：{accept}</Typography.Text>
                    </div>
                )}
            </div>
        </div>
    )
}
