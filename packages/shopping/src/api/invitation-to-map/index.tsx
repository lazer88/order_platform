import { post, PRICE_DRAW_API } from "../request";

export const exportSummitFile = () => post<any>(`${PRICE_DRAW_API}/recordOrder250517/export`, {
    responseType: 'blob'
})


export const exportSummitFile618 = () => post<any>(`${PRICE_DRAW_API}/recordOrder250618/export`, {
    responseType: 'blob'
})