import React, { memo, useImperativeHandle, useState } from '@shared/deps/react'
import modules from '../../index.module.scss'
import { Button, Space } from '@shared/deps/antd'
import { FormInstance } from '@/components/form-render'
import { TState } from '../../interface'
import { useLocation } from 'react-router-dom'
type Props = {
    pageHandle: any
    submit: (isIgnore?: boolean, isSave?: boolean) => void
    closePage: () => void
    childRefs: React.MutableRefObject<{
        current: FormInstance | null;
    }[]>
}
const Index = React.forwardRef((props: Props, ref) => {
    let { pageHandle, childRefs, submit, closePage } = props
    const { state }: TState = useLocation() ?? {}

    const [summary, setSummary] = useState({
        itemNum: 0,
        totalNum: 0
    })

    const computeFn = () => {
        console.log('子组件方法');
        let itemNum: number = 0
        let totalNum: number = 0

        childRefs?.current?.map((v, index) => {
            let data = v?.current?.getValues()
            console.log(data);

            itemNum += data?.goodsList?.length
            totalNum += data?.goodsList?.reduce(
                (sum: any, current: { commodityTotalQty: any }) => sum + (current?.commodityTotalQty ?? 0),
                0
            )
        })
        if (!itemNum) return
        setSummary({
            itemNum, totalNum
        })
    }
    useImperativeHandle(ref, () => ({
        computeFn
    }))
    return (
        <div className={modules['submit-box']}>
            <div className={modules['money-box']}>
                共 <span>{summary.itemNum}</span> 项 <i style={{ marginRight: '8px' }}></i>共
                <span>{summary.totalNum}</span> 件
            </div>
            <Space>
                {(state?.isDraft || !state?.isEdit) && <Button
                    onClick={e => submit(undefined, true)}
                    loading={pageHandle.btnLoading}
                    disabled={!pageHandle.canSubmit}>暂存</Button>}
                <Button onClick={closePage}>取消</Button>
                <Button
                    type="primary"
                    style={{ width: '120px' }}
                    onClick={e => submit()}
                    loading={pageHandle.btnLoading}
                    disabled={!pageHandle.canSubmit}
                >
                    提交
                </Button>
            </Space>
        </div>
    )
})
export default memo(Index)
