import TableConfig from "@/components/table-config";
import { useCallback, useEffect, useMemo, useState } from "@shared/deps/react"
import { commodityListColumns } from "../../config";
import ChooseCommodity from "./choose-commodity";
import { Button, Form, Space, Table } from "@shared/deps/antd";
import useConfirmModal from "@/hooks/use-confirm-modal"
import HeaderForm from "@/components/header-form";
import { useLocation } from "react-router-dom";
import { useBoolean, useResetState } from "@shared/deps/ahooks";
import PreApplyListUploadModal from "../../components/pre-apply-import-modal";
import UploadModal from "@/components/import-modal";
import { financeForecastQuotationImport, financeForecastQuotationImportDownloadFailRecord, financeForecastQuotationImportGetSuccessData, financeForecastQuotationImportTemplate } from "@/api/finance/apply-extension";
import dayjs from "@shared/deps/dayjs";
import { preapplyEditImport, preapplyEditImportDownloadFailRecord, preapplyEditImportGetSuccessData, preapplyEditImportTemplate } from "@/api/finance/pre-apply";

type Props = {
    onChange: any;
    value: commodityItem[];
    status?: number;
    dict: any;
    projectId?: number
    productLineValue: any;
    hasExecutorUnitPrice: boolean;
    sceneType?: number
}
type commodityItem = {
    productLineValue?: number
    applicationQuantity?: string
    applyTotalAmount?: string
    id: string
}
export default (({ value = [], status, onChange, dict, projectId, sceneType, productLineValue, hasExecutorUnitPrice }: Props) => {
    const { state } = useLocation()
    const [open, setOpen] = useState<{
        type?: string; show: boolean
    }>({ type: '', show: false })
        const [showUpload, upload] = useBoolean()
    const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
    const [modal, ModalDOM] = useConfirmModal()
    const [filteredDataSource, setFilteredDataSource] = useState<any[] | undefined>([]);
    const [param, setParam, resetParam] = useResetState<object|undefined>({})
    
    const handleCommodity = (e: commodityItem[]) => {
        if (!!productLineValue && e[0].productLineValue !== productLineValue && state?.type != 'edit') {
                modal.open({
                        title: '选择确认',
                        content: '当前选择商品与已选商品产品线不一致，',
                        warningMsg: '将覆盖已选商品，请确认，是否继续？',
                    footer: [
                        {
                            key: 'cancel',
                            type: 'default',
                            onClick: () => {
                                    modal.close()
                                },
                                btnText: '取消'
                        },
                            {
                                key: 'submit',
                                type: 'primary',
                                onClick: () => {
                                    onChange?.(e)
                                    modal.close()
                                    setOpen({ show: false })
                                },
                                btnText: '覆盖'
                            }]
                    })
        } else {
            onChange?.([...value,...e])
            setOpen({ show: false })
        }
    }
    const summaryColumns = ['applicationQuantity', 'applyTotalAmount', 'contractTotalAmount', 'executorTotalAmount', 'standardPrice', 'standardPriceTotalAmount']
    useEffect(() => {
        if (value && value.length > 0) {
        //     const dataWithKeys = (value || []).map((item, index) => ({
        //         ...item,
        //         id: item.id || `row-${index}-${Date.now()}`
        //     }));
            if (param) {
                setFilteredDataSource(multiFilter(param,value))
            } else {
                setFilteredDataSource(value)
            }
        } else {
            setFilteredDataSource(undefined)
        }
        
    }, [value]);

    const summaryData = useMemo(() => {
        const sums: Record<string, number> = {};
            summaryColumns.forEach(col => {
                sums[col] = 0;
                filteredDataSource?.forEach((item: any) => {
                    const value = parseFloat(item['applicationQuantity']);
                    if (!isNaN(value)) {
                        if (col == 'standardPrice') {
                            if (!isNaN(parseFloat(item.standardPrice))) {
                            sums[col] += parseFloat(item.standardPrice) * item.applicationQuantity;
                            }
                        } else if (col == 'standardPriceTotalAmount') { 
                            if (!isNaN(parseFloat(item.standardPrice))) {
                                sums[col] += parseFloat(item.applicationUnitPrice) * item.applicationQuantity;
                            }
                        } else if (col == 'applyTotalAmount') { 
                            sums[col] += parseFloat(item.applicationUnitPrice) * item.applicationQuantity;
                        } else if(col =='contractTotalAmount') { 
                            sums[col] += parseFloat(item.contractUnitPrice) * item.applicationQuantity;
                            } else if(col =='executorTotalAmount') { 
                            sums[col] += parseFloat(item.executorUnitPrice) * item.applicationQuantity;
                        } else {
                            sums[col] += value;
                        }
                    }
                });
            });
        return sums;
    }, [filteredDataSource, summaryColumns]);
    
    const SummaryRow = useCallback(() => {
        // 默认统计渲染
        return (
            <Table.Summary fixed>
                <Table.Summary.Row style={{ background: '#fafafa', fontWeight: 'bold' }}>
                    <Table.Summary.Cell index={1} colSpan={3} >合计</Table.Summary.Cell>
                    {commodityListColumns({ delFn: () => { },sceneType, hasExecutorUnitPrice }).filter((i, index) => index >1).map((field: any, index) => {
                        if (summaryColumns.includes(field.dataIndex)) {
                            if (field.dataIndex == 'standardPrice') {
                                // const sum = 
                                return <Table.Summary.Cell key={field.dataIndex} index={index -2}>
                                    <div>
                                        {summaryData['standardPrice'] ? `${(((summaryData['standardPriceTotalAmount'] / summaryData['standardPrice']) - 1) * 100).toFixed(2)}%`: '--'}
                                    </div>
                                </Table.Summary.Cell>
                            } else {
                                    const sum = summaryData?.[field.dataIndex] || 0;
                                return (
                                <Table.Summary.Cell key={field.dataIndex} index={index -2}>
                                    <div>
                                        {field.dataIndex == 'applicationQuantity'?sum :sum.toFixed(2)}
                                    </div>
                                </Table.Summary.Cell>
                            );
                            }
                        
                        }
                        return <Table.Summary.Cell key={field.dataIndex} index={index - 2} ></Table.Summary.Cell>;
                    })}


                </Table.Summary.Row>
            </Table.Summary>
        );
    }, [summaryData]);
    
    const handleBatchDelete = (list: string[] | React.Key[]) => {
        const newDataSource = filteredDataSource?.filter(item => !list.includes(item.key));
        onChange?.(newDataSource)
        setSelectedRowKey([])
    }
    const handleImportItems = (data:any) => {
        onChange?.(data)
        upload.setFalse()
    }
    const multiFilter = (filters: any, array?: any) => {
		const filterKeys = Object.keys(filters)
		// filters all elements passing the criteria
		return array?.filter((item: any) => {
			// dynamically validate all filter criteria
			return filterKeys.every(key => {
				//ignore when the filter is empty Anne
				if (!filters[key as any]) return true
				return item[key]?.toLowerCase().indexOf(filters[key]?.trim().toLowerCase()) > -1
			})
		})
    }
        useEffect(() => {
            if (param && Object.values(param).filter(Boolean).length > 0) {
                setFilteredDataSource(
                    multiFilter(param,value)
                )
            } else {
                setFilteredDataSource(value)
            }
        }, [param])
    
    return <>
        <HeaderForm
                schema={{
                    commodityModel: {
                        type: 'string',
                        title: '商品型号',
                        max: 100,
                        widget: 'input',
                        placeholder: '请输入商品型号',
                        className: 'HeadForm-schema-item',
                        props: {
                            allowClear: true
                        }
                    },
                    commodityCode: {
                        type: 'string',
                        title: '商品编码',
                        max: 100,
                        widget: 'input',
                        placeholder: '请输入商品编码',
                        className: 'HeadForm-schema-item',
                        props: {
                            allowClear: true
                        }
                    }
                }}
				submit={(e: any) =>
                    setParam(prev => ({
                        ...prev,
                        ...e
                    }))}
				reset={() => resetParam()}
				colon={false}
				hasDivider={false}
			></HeaderForm>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <Button
                type="primary"
                onClick={() => { setOpen({ show: true, type: '' }) }}
            >
                选择商品
            </Button>
            {
                sceneType == 1 &&
                <Button
                        type="primary"
                        disabled={!projectId}
                    onClick={() => { setOpen({ show: true, type: 'consult' }) }}
                >
                    选择咨询单商品
                    </Button>
            }
            {
                status == 23 && <Button type="primary" ghost onClick={()=> upload.setTrue()}>导入预报清单</Button>
            }
            {
                selectedRowKey.length > 0 && 
                <div style={{ display: 'flex',alignItems: 'center',justifyContent: 'space-between',flexGrow:1}}>
                    <Button
                        type="default"
                        danger
                        onClick={() => {
                            modal.open({
                                    title: '批量-删除确认',
                                    description: '删除商品',
                                    num: selectedRowKey.length,
                                    content: '删除后，数据不可恢复，',
                                    warningMsg: '请确认，是否继续？',
                                    footer: [
                                        {
                                            key: 'cancel',
                                            type: 'default',
                                            onClick: () => {
                                                modal.close()
                                            },
                                            btnText: '取消'
                                        },
                                        {
                                            key: 'submit',
                                            type: 'default',
                                            danger: true,
                                            onClick: () => { handleBatchDelete(selectedRowKey); modal.close() },
                                            btnText: '删除'
                                        }]
                                })
                            }}
                        >
                            批量删除
                        </Button>
                        <div>
                            已选择
                        <span style={{color: '#503fa6'}}>{
                            selectedRowKey.length}
                        </span>
                        项
                        </div>
                    </div>
            }

        </div>
        <div style={{margin: '18px 0'}}>
            产品线: {dict.commodity_product_line_value[productLineValue]}
            </div>
        <Form.List name={'priceList'}>
            {(fields, { add, remove }) => {
                return (
                    <>
                        <TableConfig
                            columns={commodityListColumns({ delFn:(index:number)=> modal.open({
                                title: '删除确认',
                                description:'删除商品',
                                    content: '删除后，数据不可恢复，',
                                    warningMsg: '请确认，是否继续？',
                                    footer: [
                                        {
                                            key: 'cancel',
                                            type: 'default',
                                            onClick: () => {
                                                modal.close()
                                            },
                                            btnText: '取消'
                                        },
                                        {
                                            key: 'submit',
                                            type: 'default',
                                            danger: true,
                                            onClick: () => { remove(index);modal.close() },
                                            btnText: '删除'
                                        }]
                                }), hasExecutorUnitPrice, sceneType })}
                            dataSource={filteredDataSource}
                            scroll={{
                                x: sceneType == 1?3400: 2500
                            }}
                            rowKey='key'
                            rowSelection={{
                                selectedRowKeys: selectedRowKey,
                                onChange: (selectedRowKeys: React.Key[]) => {
                                    setSelectedRowKey(selectedRowKeys)
                                }
                            }}
                            pagination={false}
                            summary={SummaryRow}
                        />
                    </>)
            }}
        </Form.List>
        {
            open.show &&
            <ChooseCommodity
                sceneType={sceneType}
                open={open}
                type={open.type}
                dict={dict}
                value={value}
                productLineValue={productLineValue}
                onSubmit={handleCommodity}
                projectId={projectId}
                close={() => { setOpen({ show: false }) }}
            />}
        {/* {showUpload && <PreApplyListUploadModal
            visible={showUpload}
            hasTip={true}
            onClose={() => upload.setFalse()}
            stepsTitle={['上传文件', '导入文件']}
            title={'导入预报清单'}
            uploadConfig={{
                accept: '.xlsx', // 文件类型
                postName: 'file', // 属性值
                max: 1,
                maxFileSize: 1024 * 1024,
                sceneType: sceneType,
                productLineValue: productLineValue
            }}
            id={state.id}
            confirmUpload={() => {
                console.log('下载上传模版')
            }} // 上传模板
            onSuccess={(data: any) => {
                const lists = data?.map((i: any, index: number) => {
                    return {
                        ...i,
                        selectedKey: i.commodityId + i.productionCodeId,
                    }
                })
                onChange?.(lists);
                upload.setFalse()
            }} // 成功
            dict={dict}
        />} */}
        {ModalDOM}
        <UploadModal
                    visible={showUpload}
                    title={'预报清单'}
                    hasTip={true}
                    template={{
                        api: () => preapplyEditImportTemplate(sceneType as number),
                        name: `【${dict?.finance_forecast_quotation_scene_type?.[sceneType ?? 0]}】预报清单-导入模板-${dayjs().format('YYYY-MM-DD')}.xlsx`
                    }}
                    warnMsg='注意：执行导入后，【预报清单】将整个被覆盖'
                    maxSize={1000}
                    hasExcute={false}
                    columns={[]}
                    uploadConfig={{
                        accept: '.xlsx',
                        postName: 'file',
                        extraPostObject: {forecastQuotationId: state?.id},
                        max: 1,
                        importFile: preapplyEditImport
                    }}
                    handleFile={(data) => preapplyEditImportGetSuccessData({sceneType, ...data})}
                    getSuccessData={data => handleImportItems(data)}
                    downloadFailedFile={data => preapplyEditImportDownloadFailRecord({sceneType, ...data})}
                    onClose={() => upload.setFalse()}
                />
    </>
})