interface ChromeMessage {
    type: string
    data: any
}

interface ChromeResponse {
    state: boolean
    type?: string
    message?: string
    data: any
}