// import { getCategoryTree } from "@/api/commodity"
import { getCommodityCategoryTreeV3 } from "@/api/consult/technical"
import { Cascader, Form, Tooltip } from "@shared/deps/antd"
import { useEffect, useState } from "react"

type SingleValueType = (string | number)[]

type cationList = {
	id: number
	key: number
	level: number
	name: string
	parentId: number
	children: cationList[]
    
}

const productRange = (props: {
    id: number | string
    value: any
    disabled: boolean
    onChange: (e: SingleValueType[]) => void
    className: string
    placeholder: String
}) => {
    // console.log(props)
    const { id, value, disabled, onChange, className, placeholder } = props
    // console.log(value)
    // 产品系列树
    const [cateOptions, setCateOptions] = useState<undefined | cationList[]>(undefined)

    const [popValue, setPopValue] = useState<any>(null)
    const getPopValue = (changeValue: SingleValueType[]) => {
        let endList = []
        for (let i in changeValue) {
            let labels: string[] = []
            const traverse = (nodes?: cationList[]) => {
                // console.log(nodes)
                nodes?.forEach((node: cationList) => {
                    if (changeValue[i].includes(node.key)) {
                        labels.push(node.name)
                    }
                    if (node.children) {
                        traverse(node.children)
                    }
                })
            }
            traverse(cateOptions)
            endList.push(labels.join('/'))
        }
        endList.length > 0
            ? setPopValue(
                endList.map((item, index) => {
                    return <div key={index}>{item}</div>
                })
            )
            : setPopValue(null)
    }

    const getCateData = async () => {
        const res = await getCommodityCategoryTreeV3()
        let tempData = res.data
        const convertData = (data: Array<any>) => {
            data.forEach(item => {
                if (item.children) {
                    convertData(item.children)
                }
                item.key = item.id
            })
        }
        convertData(tempData)
        setCateOptions(tempData)
    }
    useEffect(() => {
        getCateData()
    }, [])

    useEffect(() => {
        if(cateOptions && cateOptions?.length > 0 && value){
            getPopValue(value)
        }
    }, [value, cateOptions])
    
    return (
        <Form.Item name={id} style={{ width: 200, marginBottom: 0 }}>
            <Tooltip
                color="#fff"
                placement="topRight"
                title={popValue && <div style={{ color: '#333', maxHeight: '100px', overflow: 'scroll' }}>{popValue}</div>}
                styles={{
                    root: {
                        maxWidth: 'none', // 移除最大宽度限制，让宽度根据内容自适应
                        wordBreak: 'break-all', // 允许在任意字符间断开
                        whiteSpace: 'normal', // 允许文本自动换行
                        
                    }
                }}
            // trigger={['click']}
            >
                <Cascader
                    showSearch
                    placeholder={placeholder}
                    displayRender={(label, selectedOptions) => {
                        let resultList: string[] = []
                        for (let i in label) {
                            if (i === '0' || i === String(label.length - 1)) {
                                resultList.push(label[i])
                            } else {
                                resultList.push('...')
                            }
                        }
                        return resultList.join('/')
                    }}
                    options={cateOptions}
                    fieldNames={{
                        label: 'name',
                        value: 'key',
                        children: 'children'
                    }}
                    value={value}
                    showCheckedStrategy="SHOW_CHILD"
                    allowClear
                    multiple
                    maxTagCount="responsive"
                    onChange={e => {
                        getPopValue(e)
                        onChange(e)
                    }}
                ></Cascader>
                {/* </Popover> */}
            </Tooltip>
        </Form.Item>
    )
}

export default productRange