
export class ChromeClient {

    constructor() {
        this.initEvents()
    }
    static init() {
        const worker = new ChromeClient()
        worker.insertScripts()
        return worker
    }
    private insertScripts() {

    }
    private initEvents() {
        chrome.runtime.onMessage.addListener((message: ChromeMessage, _sender, sendResponse) => {
            const func: any = Reflect.get(this, `_${message.type}`)
            if (func && typeof func === 'function') {
                func.call(this, message).then(sendResponse)
            } else {
                sendResponse({ message: 'unknown message type', state: false })
            }
            return true
        })

    }

    static getChromeResponse(state: boolean, data: any, message?: any) {
        const res: ChromeResponse = {
            state,
            data,
            message
        }

        return res
    }

    static download(data:any,filename:string,type:string='text/txt'){
        
        let b:Blob
        if(typeof data ==='string'){
            b = new Blob([data],{type})
        }else{
            b = new Blob([JSON.stringify(data)],{type})
        }
        if(!chrome.downloads){
            console.log(data)
            console.log('not suport')
            return
        }
        chrome.downloads.download({
            url:URL.createObjectURL(b),
            filename,
            saveAs: true
        });
    }
    _opened(){
        return 'true'
    }
}