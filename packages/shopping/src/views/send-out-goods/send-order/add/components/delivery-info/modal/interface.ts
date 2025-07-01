import { ISelfReceiveTable } from "../interface"


interface EditableCellProps extends React.HTMLAttributes<HTMLElement> {
    editing: boolean
    dataIndex: string
    record: ISelfReceiveTable
    index: number
    options: { label: string; value: string }[]
    children: React.ReactNode
}




export type { EditableCellProps }