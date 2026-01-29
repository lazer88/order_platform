import _ from "lodash"


export const textAlignEnd = (val: JSX.Element | string, align?: boolean) => (
    <div style={{ textAlign: align ? 'left' : 'right' }}>{val}</div>
)


export const lodashToFixed = (val: string | number) => _.round(Number(val), 2).toFixed(2)
