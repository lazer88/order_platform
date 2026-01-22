export type changeApplyListItem = {
    "adjustPrice":number
    "alreadyUsedQuantity":number
    "applicationQuantity":number
    "applicationUnitPrice":number
    "approvedConsignorUnitPrice":number
    "approvedQuantity":number
    "approvedUnitPrice":number
    "attribute":number
    "changeApplyId":number
    "changeType":number
    "commodityClassification":number
    "commodityCode": string
    "commodityId":number
    "commodityModel": string
    "commoditySource":number
    "commoditySpecificationList": {
        "name": string
        "propertyId": number
        "propertyItemId": number
        "value": string
    }[]
    "consignorUnitPrice":number
    "consultId":number
    "consultItemCode": string
    "consultItemId":number
    "contractUnitPrice":number
    "displayName": string
    "executorUnitPrice":number
    "fixedUnitPrice":number
    "forecastQuotationId":number
    "forecastQuotationPriceListId":number
    "id":number
    "inquiryId":number
    "inquiryItemCode": string
    "inquiryItemId":number
    "inquiryType":number
    "isCustomization":number
    "originApprovedConsignorUnitPrice":number
    "originApprovedQuantity":number
    "originApprovedUnitPrice":number
    "originContractUnitPrice":number
    "originExecutorUnitPrice":number
    "productionCode": string
    "productionCodeId":number
    "similarCode": string
    "similarModel": string
    "standardPrice":number
    "unit": string
}