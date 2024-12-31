import { callChromeMethod } from "./com"

async function main() {
    const id = new URLSearchParams(location.search).get('id')
    if(!id){
        console.log('no id')
        return
    }
    const script = await callChromeMethod<string>('getScript', { id })
    console.log(script)
    if(!script){
        console.log('no script')
        return
    }
    
    document.write(`<script>${script}</script>`)
}

main().catch(console.error)