import useLocation from '@/hooks/use-location'
import { useEffect } from '@shared/deps/react'
import ProdectSelection from '../product-selection'

import Other from '../other'

    // type: 'productSelection' | 'otherTechnologies'

export default function Index () {
    const { state } = useLocation()
    // const { type } = state
    // useEffect(() => {
    //     console.log(state);
        
    // }, [state])
    return (
        <>
            {
                state?.type === 'productSelection' && <ProdectSelection type={'edit'} id={state?.id} isRejected={state?.isRejected === true ? true : false}/>
            }
            {
                state?.type === 'other' && <Other type={'edit'} id={state?.id} isRejected={state?.isRejected === true ? true : false}></Other>
            }
        </>
    )
}