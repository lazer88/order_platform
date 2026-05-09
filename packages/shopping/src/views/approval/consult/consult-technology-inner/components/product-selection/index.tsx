import DrawerView from "@/components/drawer";
import { useBoolean } from "@/hooks";
import { SetState } from '@shared/deps/ahooks';
import { Button } from '@shared/deps/antd';
import { useMemo } from '@shared/deps/react';
import ApprpvalDetail from './components/approval'
import modules from './index.module.scss'

type IProps = {
    projectOpen: { open: boolean; detailId: any, type: 'check' | 'approve' | 'receive' }
    setProjectOpen: SetState<{
        open: boolean;
        detailId: any;
        type: "check" | "approve" | "receive";
    }>,
    onReset: () => void
    fromApproveValue?: { id: number | string, processInstanceId: string }
    todoTasks?: any
}



export default function Index({ projectOpen, setProjectOpen, onReset, fromApproveValue, todoTasks }: IProps) {
    const [loading, setLoading] = useBoolean(false)
    const foot = useMemo(() => {
        if (projectOpen?.type === 'receive') {
            return (
                <div className={modules['footer-center']} style={{ padding: '4px' }}>
                    <Button type="primary" ghost onClick={() => setProjectOpen({ open: false })}>
                        取消
                    </Button>
                    {/* <Button
                        type="primary"
                        onClick={() => receiveOrderItem()}
                        loading={loading}
                    >
                        接单
                    </Button> */}
                </div>
            )
        } else if (projectOpen?.type === 'check') {
            return (
                <div className={modules['footer-center']}style={{ padding: '4px' }}>
                    <Button
                        type="primary"
                        onClick={() => setProjectOpen({ open: false })}
                        loading={loading}
                    >
                        关闭
                    </Button>
                </div>
            )
        } else {
            return undefined
        }

    }, [projectOpen.open])

    const title = {
        check: '查看',
        approve: '审批',
        receive: '接单'
    }

    return (
        <>
            {
                projectOpen.open && <DrawerView
                    width={1232}
                    open={projectOpen.open}
                    // 这里没有接单，只有查看和审批，里面的审批组件有按钮，去除footer
                    footer={undefined}
                    title={title?.[projectOpen?.type]}
                    onClose={() => setProjectOpen({ open: false })}
                >
                    <>
                        {
                            fromApproveValue?.id && <ApprpvalDetail
                                modalData={{
                                    id: fromApproveValue?.id,
                                    processInstanceId: fromApproveValue?.processInstanceId,
                                    type: projectOpen?.type,
                                    todoTasks: todoTasks
                                }}
                                setModalData={setProjectOpen}
                                onReset={onReset}
                            />
                        }
                    </>
                </DrawerView>
            }
        </>
    )
}