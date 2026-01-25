import { useEffect } from '@shared/deps/react'
import { useLocation } from 'react-router-dom'
import ProdectSelection from '../add'
    // type: 'productSelection' | 'otherTechnologies'

export default function Index () {
    const { state } = useLocation()
    // const { type } = state
    // useEffect(() => {
    //     console.log(state);
        
    // }, [state])
    return (
        <>
            <ProdectSelection />
        </>
    )
}