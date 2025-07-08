import Template from '@/components/template'
import { Form, Input, InputNumber, Typography } from '@shared/deps/antd'
import { memo, useContext, useMemo } from '@shared/deps/react'
import { useLocation } from 'react-router-dom'
import { TProduct } from '../../../interface'
import { ColumnWidgetProps } from './widgets/interface'
import widgets from './widgets'


const Index: React.FC<ColumnWidgetProps> = props => {
    const { id, editable, dataIndex, index, isFromConsult, children, detail, state, record, ...restProps } =
        props

    const RenderView = useMemo(() => widgets[dataIndex] ?? (() => <></>), [dataIndex])

    const dataIndexArr = ['notes', 'externalResidualPressure', 'commodityModel', 'commodityCode', 'commodityPrice']
    return (
        <td {...restProps}>
            <Template open={dataIndexArr.includes(dataIndex)} fillers={props.children}>
                <RenderView
                    id={id}
                    index={index}
                    dataIndex={dataIndex}
                    record={record}
                    isFromConsult={isFromConsult}
                    state={state}
                    detail={detail}
                />
            </Template>
        </td>
    )
}
export default memo(Index)
