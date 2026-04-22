import TitleBar from "@/components/title-bar"
import modules from '../index.module.scss'
import { useMemo } from "@shared/deps/react"
import { Form, FormInstance as FormRenderInstance } from "@shared/deps/antd"
import ListTable from '../list-table'
import FormRender, { FormInstance, WidgetProps } from "@/components/form-render"
import { addConsultFormConfig } from './config'
import { ICapions } from "../interface"
import { getShowByValue } from "@shared/src/views/consult-technology/product-selection/config"
import { setEndFile } from "@shared/src/views/consult-technology/product-selection/submit-config"
import { findPathByName, findPathByValue } from "../config"

// 1 是商技服答复 2 是采购部答复 3是商经部答复业务科室 4是订单管理科
type IReplyType = 1 | 2 | 3 | 4

interface IProps {
    openType: "check" | "approve" | "receive"
    // replyType: IReplyType
    replyType: number
    isAllDisabled?: boolean                 // 是否全部禁用
    pricingingform?: FormRenderInstance<any>
    replyForm: React.RefObject<FormInstance>
    checkEditPermission: Record<string, Record<string, {
        check: boolean;
        edit?: boolean;
        name?: string;
    }>>
    dict?: any
    captions?: ICapions[]
    consultType?: number | string
}

export default function Index(props: IProps) {
    const {
        openType,
        replyType,
        isAllDisabled,
        pricingingform,
        replyForm,
        checkEditPermission,
        captions,
        dict,
        consultType
    } = props
    // const titleNameList = {
    //     1: '商技服答复',
    //     2: '采购部答复',
    //     3: '商经部答复',
    // }
    const readOnlyValue = isAllDisabled || openType === 'check'
    const titleName = dict?.consult_reply_module_type?.[replyType]

    const listDom = useMemo(() => {
        // 专用工具，工程辅材这两个节点不放开编辑权限，备品备件都放开编辑权限
        const taskDisabled = consultType === 8 || consultType === 9 ? ['采购部答复', '商经部订单管理科答复'] : []
        // 全部禁用 || 查看 || 无编辑权限 || 260121 为采购部答复节点，或订单管理科答复节点，后端需要数据，流程放开编辑权限，但是前端先限制不可编辑，后续确认要放开编辑权限再放开
        const disabledList = isAllDisabled || openType === 'check' || !checkEditPermission?.deliveryReply?.materialItemList.edit || taskDisabled?.includes(titleName)

        const categoryNameMap: Record<number, string> = {
                8: '工程辅材',
                9: '专用工具',
                10: '备品备件'
            }
        return (
            // <Form form={pricingingform}>
            pricingingform && <>
                <TitleBar label={'物料清单'}></TitleBar>
                <div style={{ marginBottom: '20px' }}>
                    <ListTable
                        type={disabledList ? 'view' : 'edit'}
                        form={pricingingform}
                        dict={props?.dict}
                        captions={captions}
                        consultType={consultType}
                        onSetImport={(list: any[]) => {
                            const items: Partial<any>[] = list?.map(i => {
                                return {
                                    ...i,
                                    categoryId: findPathByName(captions || [], categoryNameMap[consultType as number] || '专用工具'),
                                    unit: dict?.map?.consult_commodity_unit?.find((u: any) => u.label === i.unit)?.value,
                                    // 新节点，没有ReplyDTOId，里面的也不传id
                                    noCode: i.noCode === true ? [1] : undefined,
                                }
                            })
                            pricingingform.setFieldValue('materialDetailList', items)
                            // console.log(newValue)
                        }}
                    ></ListTable>
                </div>

            </>
            // </Form>
        )
    }, [captions, pricingingform, consultType])

    const fileShowDom = (props?: WidgetProps) => {
        const file = setEndFile(props?.value)
        return file ? getShowByValue(file) : '--'
    }

    return <>
        <TitleBar label={titleName} ></TitleBar>
        <div className={modules.card}>
            {listDom}

            <FormRender
                colon={readOnlyValue}
                readOnly={readOnlyValue}
                ref={replyForm}
                widgets={{ fileShowDom }}
                schema={addConsultFormConfig(checkEditPermission, 'deliveryReply', isAllDisabled)}
            />
        </div>
    </>
}