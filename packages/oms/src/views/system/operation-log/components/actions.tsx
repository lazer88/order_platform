import Template from "@/components/template";
import { IOperationLogItem } from "../interface";
import { Button, Empty, Table, TableColumnsType, Typography } from "@shared/deps/antd";
import { useSetState } from "ahooks";
import DrawerView from "@/components/drawer";
import TitleBar from "@/components/title-bar";
import { useEffect } from "react";
import { getLogDetail } from "@/api/system/operation-log";
import dayjs from "@shared/deps/dayjs";

interface DataType {
    name: string
    value: string
}

const Index: React.FC<IOperationLogItem> = props => {
    const { id } = props
    const [modalData, setModalData] = useSetState({
        open: false,
        title: '修改订单',
        onClose: () => setModalData({ open: false }),
        footer: <div style={{ display: 'flex', justifyContent: 'flex-end'}}>
            <Button
                type="primary"
                onClick={() => setModalData({ open: false })}
            >
                关闭
            </Button>
        </div>,
        dataSource: [
            {
                name: '操作人',
                value: '张三'
            },
            {
                name: '操作时间',
                value: '2025-07-08 14:25:36'
            },
            {
                name: '操作内容',
                value: 'dfdfdfdfdff'
            }
        ],
        extend: ''
        // extend: '{"name":"John","age":30,"pets":[{"name":"Fluffy","type":"cat"}]}'
    })

    const columns: TableColumnsType<DataType> = [
        {
            title: '名称',
            dataIndex: 'name',
            width: 100,
            align: 'right',
            onCell: record => ({
                style: {
                    backgroundColor: '#F7F7F7',
                    color: '#9D9D9D',
                    fontWeight: "400"
                }
            })
        },
        {
            title: '内容',
            dataIndex: 'value'
        }
    ]

    // const jsonData = '{"name":"John","age":30,"pets":[{"name":"Fluffy","type":"cat"}]}';
    const JsonViewer = ( jsonString: string ) =>  {
        try {
            const parsedJson = JSON.parse(jsonString);
            const formattedJson = JSON.stringify(parsedJson, null, 2); // 2空格缩进
            
            return (
            <div className="json-viewer">
                <pre>{formattedJson}</pre>
            </div>
            );
        } catch (error) {
            return <div>Invalid JSON: {error}</div>;
        }
    }

    const getDetail = (id: number | string) => {
        getLogDetail(id).then(({ data }) => {
            console.log(data,'dfdfa');
            const { operationAction, operatorName, operationTime, operationContent, extend, operationAccount } = data
            setModalData({
                open: true,
                // 操作动作用作标题
                title: operationAction,
                dataSource: [
                    {
                        name: '操作人',
                        value:  `${operatorName}${operationAccount && `（${operationAccount}）`}`
                    },
                    {
                        name: '操作时间',
                        value: operationTime ? dayjs(operationTime).format('YYYY-MM-DD HH:mm:ss') : '--'
                    },
                    {
                        name: '操作内容',
                        value: operationContent
                    },
                ],
                extend
            })
        })
    }

    return <>
        <Template type="btn" src={`/system/operation-log/detail`}>
            <Typography.Link onClick={() => {
                id && getDetail(id)
            }}>明细</Typography.Link>
        </Template>
        <DrawerView
            {...modalData}
        >
            <>
                <Table 
                    bordered
                    showHeader={false}
                    columns={columns}
                    dataSource={modalData?.dataSource}
                    pagination={false}
                ></Table>
                <TitleBar label={'JSON'} style={{ marginTop: '32px' }}></TitleBar>
                <div style={{ padding: '16px', backgroundColor: '#f5f4fb', borderRadius: '8px' }}>
                    {modalData?.extend ? JsonViewer(modalData?.extend) : <Empty/>}
                </div>
            </>
        </DrawerView>
    </>
}

export default Index