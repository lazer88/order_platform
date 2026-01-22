import {getProjectInfoByParam } from "@/api/finance/price-apply"
import ProjectInformation from "@/views/finance/price-apply/components/project-information"
import { useEffect, useState } from "@shared/deps/react"

export default (({ id, dict }: { id: number;  dict: any}) => {
    const [state, setState] = useState({})
    useEffect(() => {
        id && getData()
    }, [id])
    const getData = async () => {
        const res = await getProjectInfoByParam({ id: id })
        setState({
            ...res.data, projectSetId: id 
        })
    }
    return <>
        <ProjectInformation detailState={state} dict={dict} />
    </>
})