type ScriptResourceInfoType = 'lib' | 'cache' | 'resource'
interface ScriptResourceInfo {
    id: string
    sid: string
    key: string
    type: ScriptResourceInfoType
    data: string | Blob | File | number
}