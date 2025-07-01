import { commodityPageForConsult } from "@/api/consult/technical";
import { Form, FormInstance, Select } from "antd";
import { Rule } from "antd/lib/form";
import { NamePath } from "antd/lib/form/interface";
import { SetStateAction, useEffect, useState } from "react";

interface Props {
	name: NamePath
    style?: any
    restField: any
    form: FormInstance<any>
    valueName: NamePath
    label?: string
    required?: boolean
    rules?: Rule[]
}

export default function Index (props: Props){
    const { name, style, form, valueName, restField, label, required, rules } = props
    const [modalOptions, setModalOptions] = useState<any>([])
    const [searchValue, setSearchValue] = useState<string>('')
    const [selectValue, setSelectValue] = useState<any>('')
    const [totalNum, setTotalNum] = useState<Number>(0)
    const [open, setOpen] = useState(false);
    const onSearchModal = (value: string) => {
        setSearchValue(value)
        if(value){
            commodityPageForConsult({modelAllLike: value, page: 1, size: totalNum}).then(({ data }) => {
                console.log(data);
                let endData = data.records.map((item: { label: string; series: string; commodityModel: string; value: any; commodityId: any; }) => {
                    item.label = `${item.series ? item.series + '/' : item.series}${item.commodityModel} `
                    item.value = item.commodityId
                    return item
                })
                setModalOptions(endData)
            })
        }else{
            setModalOptions([])
        }
    }
    const getDrop = (menu: React.ReactElement<any, string | React.JSXElementConstructor<any>>) => {
        // 一开始不显示，搜索之后
        // 有数据显示数据
        // 无数据显示直接填写
        return (
            <>
                {
                    searchValue === '' ? <>
                        <div style={{ padding: "41px 12px" }}>请输入型号进行模糊搜索</div>
                    </> : <>
                    {
                        modalOptions.length > 0 ? menu : 
                        <div style={{ padding: "41px 12px" }}>未找到该型号的信息，
                            <span 
                                style={{ color: '#503FA6', cursor: 'pointer'}}
                                onClick={() => {
                                    form.setFieldValue(valueName, searchValue)
                                    // setModalOptions([
                                    //     {
                                    //         label: '111',
                                    //         value: '111'
                                    //     }
                                    // ])
                                    // setSelectValue('111')
                                    setOpen(false)
                                }}
                            >点击这里确认使用该型号
                            </span>
                        </div>
                    }
                    </>
                }
            </>
        )
    }

    useEffect(() => {
        commodityPageForConsult({}).then(({ data }) => {
            setTotalNum(data?.total)
        })
    }, [])

    return(
        <>
            <Form.Item
                name={name}
                style={style}
                {...restField}
                label={label}
                required={required}
                rules={rules}
            >
                <Select 
                    open={open}
                    onOpenChange={(v) => setOpen(v)}
                    styles={{
                        popup: {
                            root: { width: '100px' }
                        }
                    }}
                    options={modalOptions}
                    showSearch
                    onSearch={onSearchModal}
                    onChange={(e) => setSearchValue(e)}
                    allowClear
                    filterOption={false}
                    labelInValue
                    popupRender={(menu) => getDrop(menu)}>
                    </Select>
            </Form.Item>
        </>
    )
}