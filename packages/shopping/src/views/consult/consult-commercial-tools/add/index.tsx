
import { useEffect, useState } from '@shared/deps/react'
import { useLocation } from 'react-router-dom'
import modules from './index.module.scss'
import DefaultTools from './default-tools';
import SpareParts from './spare-parts';

export default function Index() {
    const { state } = useLocation()
    const type = state?.type ? String(state?.type) : ''
    console.log(type, 'type');
    
    return (
        <>
            {(type === '8' || type === '9') && <DefaultTools />}
            {type === '10' && <SpareParts />}
        </>
    )
}