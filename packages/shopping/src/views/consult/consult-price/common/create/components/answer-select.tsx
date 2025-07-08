import { getMateralInfoAnswer } from "@/api/consult/price/uncoded"
import { TreeSelect } from "@shared/deps/antd"
import { useEffect, useState } from "@shared/deps/react"
interface ListProps {
	id: number | string
    name: string
    userList?: { id: number; nickname: string;mobile?: string }[]
	children?: ListProps[]
}

export default (props: any) => {
    const [val, setVal] = useState(props.value)
    const [options, setOptions] = useState<ListProps[] | undefined>(undefined)
    const listHandle: (arr?: ListProps[]) => ListProps[] | undefined = arr => {
        const list = arr
            ?.map(e => {
                const { id, name, children: childrenCopy, userList } = e
                const users = userList?.map(e => ({ id: e.id, name: e.nickname,mobile: e.mobile }))
                const children = [
                    ...(listHandle(childrenCopy?.map(e => ({ ...e, disableCheckbox: true }))) ?? []),
                    ...(users ?? [])
                ]
                if (children.length === 0) {
                    return void 0
                }
                return {
                    id: `${id}`,
                     name,
                    disableCheckbox: true,
                    disabled: true,
                    children
                }
            })
            .filter(Boolean) as ListProps[]
        return list
    }
    const getOptions = () => {
        getMateralInfoAnswer().then(res => {
            const list = listHandle(res.data)
            setOptions(list)
        })
    }
    const onchange = (val: number) => {
        setVal(val)
        props.onChange?.(val)
    }
    useEffect(() => {
        getOptions()
    }, [])
    return (
        <TreeSelect
            showSearch
            value={val}
            placeholder="请选择"
            treeData={options}
            onChange={onchange}
            fieldNames={{ label: 'name', value: 'id' }}
            treeNodeFilterProp='name'
            onSelect={(a, b) => {
                props.onSelect(a, b)
            }}
        />
)
}