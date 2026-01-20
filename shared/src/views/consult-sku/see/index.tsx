import React from 'react'
import Views from '../approval/components/children'
type Props = {
	id: number
	consultProjectId: number
}
export default function index(props: Props) {
	return <Views {...props}></Views>
}
