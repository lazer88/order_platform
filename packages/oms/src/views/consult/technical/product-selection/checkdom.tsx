import TitleBar from "@/components/title-bar"
import { Descriptions, Form, Input, InputNumber, Popconfirm, Select, Table, Typography, message } from '@shared/deps/antd'
import { DescripItem, consultFormConfig, dict, formLabel, getShowByValue, projectInfo, searchTreeById } from "@shared/src/views/consult-technology/product-selection/config"
import { Key, ReactNode, useContext, useEffect, useRef, useState } from '@shared/deps/react'
import modules from './index.module.scss'
import FormRender, { FormInstance } from "@/components/form-render"
import { checkTechnologicalConsult, getCommodityCategoryTree, getOpptyProjectInfoDetail, technologyApprovalCompleteTask, viewTechnologicalConsult } from "@/api/consult/technical"
import dayjs from '@shared/deps/dayjs'
import { IConsultTechnology, IProjectDetail, ITechnologyItem } from "@shared/src/views/consult-technology/product-selection/interface"
// import { IConsultTechnology, IProjectDetail, ITechnologyItem } from "./interface"

// const keys = `oppty_project_type,oppty_project_status,oppty_participation_mode,oppty_project_type,consult_market_conditions,consult_fixed_or_variable_frequency,consult_product_type`
// const dict = await DictHandler(keys, {
// 	structure: ObjectMapStructure
// })

interface Item {
    key: string;
    name: string;
    age?: number;
    address: string;
}

interface EditableCellProps extends React.HTMLAttributes<HTMLElement> {
    editing: boolean;
    dataIndex: string;
    title: string;
    inputType: 'number' | 'text';
    record: Item;
    index: number;
}

interface IProps {
    id: number
}

export default function Index(props: IProps){
    const [projectDetail, setProjectDetail] = useState<IProjectDetail>()
    const [seriesName, setSeriesName] = useState('')
    const [consultTechnology, setConsultTechnology] = useState<IConsultTechnology>()
    const [technologyItem, setTechnologyItem] = useState<ITechnologyItem>()

    useEffect(() => {
		if (props?.id) {
			checkTechnologicalConsult(props?.id).then(async ({ data }) => {
                // console.log(data);
                let consultTechnology = data?.consultTechnology
                setConsultTechnology(data?.consultTechnology)
                setTechnologyItem(data?.technologyItem)
                let technologyReply = data?.technologyReply
                if(technologyReply !== null){
                    technologyReply.projectType = dict?.oppty_project_type?.[technologyReply.projectType]
                }
                // setTechnologyReply(technologyReply)
                if(data?.consultTechnology?.opptyProjectId){
                    // setProjectDetail
                    getOpptyProjectInfoDetail({id: data?.consultTechnology?.opptyProjectId}).then(({ data }) => {
                        setProjectDetail({
                            ...data, 
                            id: consultTechnology?.opptyProjectId,
                            engineeringDescription: consultTechnology?.engineeringDescription
                        })
                    })
                }
                const res = await getCommodityCategoryTree()
                setSeriesName(data?.technologyItem?.categoryName ? data?.technologyItem?.categoryName : searchTreeById({ id: 1, children: res.data}, data?.technologyItem?.categoryId)?.name)

            })
		}
	}, [props?.id])
    return (
        <div className={modules['right']}>
        <div style={{ marginLeft: '12px', paddingBottom: '16px', marginBottom: '16px', borderBottom: '1px solid #ecebf0'}}>
            <div style={{ fontWeight: 600, fontSize: '16px', marginBottom: '8px'}}>咨询单号：{consultTechnology?.code}</div>
            <div style={{ display: 'flex', alignItems: 'center'}}>
                <div style={{ color: '#666666'}}>
                    <div style={{ marginBottom: '16px'}}>申请人</div>
                    <div>{consultTechnology?.applicant}</div>
                </div>
                <div style={{ borderLeft: '1px solid #ecebf0', width: '1px', height: '40px', margin: '0 24px'}}></div>
                <div style={{ color: '#666666'}}>
                    <div style={{ marginBottom: '16px'}}>申请人联系电话</div>
                    <div>{consultTechnology?.applicationPersonPhone}</div>
                </div>
                <div style={{ borderLeft: '1px solid #ecebf0', width: '1px', height: '40px', margin: '0 24px'}}></div>
                <div style={{ color: '#666666'}}>
                    <div style={{ marginBottom: '16px'}}>申请时间</div>
                    <div>{dayjs(consultTechnology?.applicationTime).format('YYYY-MM-DD HH:mm:ss')}</div>
                </div>
            </div>
        </div>
        <TitleBar label={'项目信息'}></TitleBar>
        <Descriptions column={3} colon={false}>
        {projectDetail && projectInfo(projectDetail)}
        </Descriptions>
        <div >
        <div style={{ marginBottom: '45px' }}></div>
        <TitleBar label={'咨询信息'}></TitleBar>
            <div className={modules['card']}>
                <TitleBar label={'产品信息'}></TitleBar>
                <Descriptions column={3}>
                    {DescripItem('产品系列', <>{seriesName ? seriesName : '/'}</>)}
                    {DescripItem('产品机型', <>{technologyItem?.model ? technologyItem?.model : '/'}</>)}
                </Descriptions>
                <TitleBar label={'咨询内容'} style={{ marginTop: '48px'}}></TitleBar>
                <Descriptions column={3}>
                    {DescripItem('选型需求', <>{technologyItem?.selectionRequirement}</>)}
                </Descriptions>
                <Descriptions column={3}>
                    {DescripItem('附件', <div>{technologyItem?.file ? getShowByValue(technologyItem?.file) : '--'}</div>)}
                </Descriptions>
                <Descriptions column={3}>
                    {
                        technologyItem?.consultPricingInfo === true && DescripItem('同时咨询', <>核价信息</>)
                    }
                </Descriptions>
            </div>
        
        </div>
        </div>
    )
}

