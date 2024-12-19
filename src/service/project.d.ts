type ScriptRunAt = 'document_start' | 'document_end' | 'document_idle'

interface ProjectItem {
    id: string
    name: string
    matches: string[]
    code: string
    source: string
    url?: string
    installTime: number
    description?: string
    updateTime?: number
    author: string
    version: string
    size?: number
    enabled: boolean
    public?: boolean
    icon?: string
    runAt?: ScriptRunAt
    templates: {[key: string]: string}
}