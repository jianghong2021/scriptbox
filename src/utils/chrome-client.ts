
export class ChromeClient {

    constructor() {
        this.initEvents()
    }
    static init() {
        const client = new ChromeClient()
        return client
    }
    private initEvents() {
        window.addEventListener('message',(event:MessageEvent) => {
            const {type,data} = event.data
            const func: any = Reflect.get(this, `_${type}`)
            if (func && typeof func === 'function') {
                func.call(this, data)
            }
        })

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

    _installDogScript(url: string) {
        chrome.runtime.sendMessage({ type: 'installScript', data: url })
    }
}