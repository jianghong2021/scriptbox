type ScriptRunAt = 'document_start' | 'document_end' | 'document_idle'
type ScriptType = 'content' | 'window' | 'sidePanel' | 'editorPlugin'
type ProjectItemProgrammingType = 'both' | 'text' | 'blockly'

interface ProjectItemWindow {
    icon?: string
    title?: string
    left?: number
    top?: number
    width?: number
    height?: number
}

interface ScriptsubscriptMap {
    id: string
    title: string
}

interface ProjectItem {
    id: string
    name: string
    type: ScriptType
    programmingType: ProjectItemProgrammingType
    external?: boolean
    requires: string[]
    resources: string[]
    description: string
    matches: string[]
    exclude?: string[]
    include?: string[]
    code: string
    source: string
    url?: string
    installTime: number
    updateTime?: number
    author: string
    version: string
    size?: number
    enabled: boolean
    public?: boolean
    icon?: string
    runAt?: ScriptRunAt
    useDog: boolean
    templates: { [key: string]: string }
    window?: ProjectItemWindow
    error?: string
    lastTime?: number
    retryCount?: number
    loading?: boolean
    useGM?: boolean
    runtime?: {
        subscriptMap: ScriptsubscriptMap[]
    }
}