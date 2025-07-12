type ResourceInfoType = chrome.webRequest.ResourceType | '3dmodle' | 'canvas';
interface ResourceInfo {
    name: string;
    url: string;
    type: ResourceInfoType;
}

interface ContentMessage {
    type: string
    data?: any
}

type ContentEventerHandler = (msg: ContentMessage) => void

type ContentEventerDataType = 'dom' | 'normal'

declare const DogruntimeData: { [k: string]: any }

declare const GM:any,Dog:any