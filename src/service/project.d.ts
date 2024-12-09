interface ProjectItem {
    id: number
    name: string
    matches: string[]
    code: string
    source: string
    url?: string
    installTime: number
    author: string
    version: string
    enabled: boolean
    public?: boolean
}