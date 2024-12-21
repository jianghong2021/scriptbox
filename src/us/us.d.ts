type ResourceInfoType = chrome.webRequest.ResourceType | '3dmodle' | 'canvas';
interface ResourceInfo{
    name: string;
    url: string;
    type: ResourceInfoType;
}