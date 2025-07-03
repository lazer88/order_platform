import { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { useSelector } from 'react-redux'
import { StoreState } from '@/store'
import { Cascader, Form, message, Spin, Tooltip } from '@shared/deps/antd'
import TableRender, { TableRefProps } from '@/components/table-render'
import { columns, formInputList } from './config'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Columns, PageState, Params } from './interface'
import { pagination } from '@/const'
import dayjs from '@shared/deps/dayjs'
import useCountDown from '@/hooks/use-count-down'
import productRange from './components/productRange'
import UploadModal from './components/import-modal'
import { exportMerchantData, getCategoryTree, getMerchantFailData, getMerchantImportSuccessData, getMerchantList, getTemplate, uploadMerchantImportFile } from '@/api/order/merchant-pick-up'

type SingleValueType = (string | number)[]

type cationList = {
    id: number
    key: number
    level: number
    name: string
    parentId: number
    children: cationList[]
}

let downTimer: NodeJS.Timeout

const Index: React.FC = () => {
    const [showImportModal, setShowImportModal] = useState<boolean>(false)
    const form = useRef<TableRefProps>(null)
    // 是否刚进页面，需要请求完两个选择框的数据再加载，防止渲染错误
    const [isFinish, setIsFinish] = useState<boolean>(true)
    const { user } = useSelector((store: StoreState) => store.counter)
    const [state, setState] = useSetState<Partial<PageState>>({
        loading: false,
        total: 0,
        pagination,
        export: {
            loading: false
        }
    })
    const [cateOptions, setCateOptions] = useState< {
        name: string
        id: string
    }[]>([])

    const onExport = () => {
        return new Promise<void>((resolve, reject) => {
            if (state.total && form.current?.validateFields) {
                form.current?.validateFields().then(async formData => {
                    const { createdTime, ..._formData } = formData ?? {}
                    const [beginCreatedTime, lastCreatedTime] = createdTime ?? []
                    const params = {
                        ..._formData,
                        createdTimeStart: beginCreatedTime ? new Date(beginCreatedTime + ' 00:00:00').getTime() : void 0,
                        createdTimeEnd: lastCreatedTime ? new Date(lastCreatedTime + ' 23:59:59').getTime() : void 0,
                        categoryIdList: _formData?.categoryIdList?.flat(),
                    }
                    let res = await exportMerchantData(params)
                    try {
                        const { data, headers } = res
                        const blob = new Blob([data])
                        const url = window.URL.createObjectURL(blob)
                        const a = document.createElement('a')
                        a.href = url
                        a.download = headers?.filename
                            ? decodeURIComponent(headers?.filename)
                            : `商机提货数据.${dayjs(headers?.date ?? '').format('YYYY-MM-DD HH:mm:ss')}.xlsx`
                        a.click()
                        a.remove()
                        resolve()
                    } catch (error) {
                        message.error(`导出发生错误、请联系管理员`)
                        console.log(error)
                        reject()
                    }
                    // const getDownloadBillingKey =
                    //     user?.customerType === 1 ? getDownloadCustomerBillingKey : getDownloadSaleBillingKey
                    // getDownloadBillingKey(params)
                    //     .then(res => {
                    //         const { data: key } = res
                    //         console.log(res)
                    //         getDownloadProgress(key, resolve, reject)
                    //     })
                    //     .catch(() => {
                    //         reject()
                    //     })
                })
            } else {
                message.warning('暂无数据可以导出')
                reject()
            }
        })
    }

    const { timeRemain, loading, disabled, onStart } = useCountDown({ onRequest: onExport })

    // const getDownloadProgress = useMemoizedFn(async (key: string, resolve, reject) => {
    //     downTimer = setTimeout(async () => {
    //         try {
    //             let { data } = await getDownloadProgressManager()
    //             if (data.percentage == 100) {
    //                 resolve()
    //                 clearTimeout(downTimer)
    //                 //根据uniqueIds唯一标识下载文件
    //                 data.uniqueIds?.map(async (ids: string) => {
    //                     let res = await getDownloadBillingFile(ids)
    //                     console.log(res)
    //                     try {
    //                         const { data, headers } = res
    //                         const blob = new Blob([data])
    //                         const url = window.URL.createObjectURL(blob)
    //                         const a = document.createElement('a')
    //                         a.href = url
    //                         a.download = headers?.filename
    //                             ? decodeURIComponent(headers?.filename)
    //                             : `开单明细报表.${dayjs(headers?.date ?? '').format('YYYY-MM-DD HH:mm:ss')}.xlsx`
    //                         a.click()
    //                         a.remove()
    //                     } catch (error) {
    //                         message.error(`导出发生错误、请联系管理员`)
    //                         console.log(error)
    //                     }
    //                 })
    //             } else {
    //                 getDownloadProgress(key, resolve, reject)
    //             }
    //         } catch (e) {
    //             console.log(e)
    //             reject()
    //         }
    //     }, 1000)
    // })

    const onRequest = (values: Partial<Params>) => {
        return new Promise<{ records: Partial<Columns>[]; total: number }>(async (resolve, reject) => {
            // 关闭loading方法
            const setDefaultLoading = () => {
                setState({
                    loading: false,
                    export: {
                        loading: false
                    }
                })
            }
            setState({
                loading: true,
                total: 0,
                pagination: {
                    page: values?.page,
                    size: values?.size
                },
                export: {
                    loading: true
                }
            })
            const [beginCreatedTime, lastCreatedTime] = values?.createdTime ?? []
            const endParams = {
                ...values,
                createdTimeEnd: lastCreatedTime ? new Date(lastCreatedTime + ' 23:59:59').getTime() : void 0,
                createdTimeStart: beginCreatedTime ? new Date(beginCreatedTime + ' 00:00:00').getTime() : void 0,
                categoryIdList: values?.categoryIdList?.flat(),
                createdTime: undefined
            }
            const getList = getMerchantList
            // 如果没有客户，则不调用接口查询
            // if (endParams?.ofbp || user?.customerType !== 1) {
                getList(endParams)
                    .then(({ data }) => {
                        setState({
                            loading: false,
                            total: data.total,
                            export: {
                                loading: false
                            }
                        })
                        resolve({ records: data?.records, total: data.total })
                    })
                    .catch(reject)
                    .finally(() => {
                        setDefaultLoading()
                    })
            // } else {
            //     setDefaultLoading()
            //     resolve({ records: [], total: 0 })
            // }
        })
    }

    useEffect(() => {
        getCategoryTree().then(({ data }) => {
            setCateOptions(data)
        })
    }, [])

    const tableDom = useMemo(() => {
        const actions = [
            
            {
                type: 'primary',
                src: `${location.pathname}/import`,
                // loading: loading || state?.export?.loading,
                // disabled: disabled,
                text: `导入`,
                onClick: () => setShowImportModal(true)
            },
            {
                type: 'primary',
                src: `${location.pathname}/export`,
                loading: loading || state?.export?.loading,
                disabled: disabled,
                text: `导出${timeRemain}`,
                onClick: onStart
            },
        ]
        return (
            <Spin spinning={!isFinish} size="large" tip="正在加载中、请稍候...">
				{isFinish === true ? (
					<TableRender
						actions={actions}
						columns={columns}
						ref={form}
						query={{ properties: formInputList(cateOptions), widgets: { productRange }  }}
						scroll={{ x: 1700 }}
						onRequest={onRequest}
					/>
				) : (
					<></>
				)}
			</Spin>
        )
    }, [timeRemain, loading, state?.export?.loading, disabled, isFinish, productRange, setShowImportModal, getCategoryTree])

    return <div style={{ height: '100%', width: '100%' }}>
        {tableDom}
        {showImportModal && (
            <UploadModal
                visible={showImportModal}
                title={'提货数据'}
                // hasTip={true}
                template={{
                    // 模板文件？可能要改
                    api: getTemplate,
                    name: '商家提货数据-导入模板'
                }}
                columns={[]}
                uploadConfig={{
                    accept: '.xlsx',
                    postName: 'file',
                    max: 1,
                    // 上传文件
                    importFile: uploadMerchantImportFile
                }}
                // 最后的导入文件
                handleFile={getMerchantImportSuccessData}
                // 返回的成功数据
                getSuccessData={data => {
                    console.log(data)
                    message.success('导入成功')
                    form.current?.tableInit()
                    setShowImportModal(false)
                }}
                // 下载错误文件
                downloadFailedFile={getMerchantFailData}
                onClose={() => setShowImportModal(false)}
            />
        )}
        </div>
}
export default Index
