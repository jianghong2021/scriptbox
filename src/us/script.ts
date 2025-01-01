import { callChromeMethod, initSandBoxEvents } from "./com"
interface ScriptInfo {
    info: any
    title: string
    code: string
}
initSandBoxEvents()
async function main() {
    const id = new URLSearchParams(location.search).get('id')
    if (!id) {
        console.log('no id')
        return
    }
    const script = await callChromeMethod<ScriptInfo>('getScript', { id })
    document.title = script.title
    if(script.info || script.info){
        const icon = document.createElement('link')
        icon.rel = 'shortcut icon'
        icon.type = 'image/x-icon'
        icon.href = script.info.icon
        document.head.appendChild(icon)
    }
    const iframe = document.querySelector('iframe') as HTMLIFrameElement
    if (!iframe) {
        console.log('no iframe')
        return
    }

    iframe.onload = () => {
        iframe.contentWindow?.postMessage({ type: 'create-script', data: script.code }, '*')
    }

}

main().catch(console.error)