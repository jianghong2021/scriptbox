import { ProjectService } from "@/service/projects-api"

export class ChromeWorker {
    constructor() {
        this.initEvents()
    }
    static init() {
        const worker = new ChromeWorker()
        worker.insertScripts()
        return worker
    }
    private insertScripts() {
        this._registScripts()
    }
    private initEvents() {
        chrome.runtime.onMessage.addListener((message: ChromeMessage, _sender, sendResponse) => {
            const func: any = Reflect.get(this, `_${message.type}`)
            if (func && typeof func === 'function') {
                func.call(this, message).then(sendResponse)
            } else {
                sendResponse('unknown message type')
            }

            return true
        })


    }

    async _showExtPopup() {
        try {
            await chrome.action.openPopup()
            return ChromeWorker.getChromeResponse(true, undefined)
        } catch (error) {
            return ChromeWorker.getChromeResponse(false, undefined, error)
        }
    }

    async _createWindow(url: string, width: number, height: number) {
        const win = await chrome.windows.create({
            url,
            type: 'popup',
            height,
            width
        })
        return win
    }

    async _openTab(msg: ChromeMessage) {
        try {
            if (!msg.data.url) {
                return ChromeWorker.getChromeResponse(false, undefined, 'open tab error,url not null')
            }
            if (msg.data.new === false) {

                chrome.tabs.update({
                    url: msg.data.url
                })
                return ChromeWorker.getChromeResponse(true, undefined)
            }

            await chrome.tabs.create({
                url: msg.data.url
            })
            return ChromeWorker.getChromeResponse(true, undefined)
        } catch (error) {
            console.error(error)
            return ChromeWorker.getChromeResponse(false, undefined, 'open tab error')
        }
    }

    static getChromeResponse(state: boolean, data: any, message?: any) {
        const res: ChromeResponse = {
            state,
            data,
            message
        }

        return res
    }

    async _registScripts() {
        try {
            if (!chrome.userScripts) {
                throw new Error('need developer mode')
            }
            const scripts = await ProjectService.list()
            const scriptsTemp = await chrome.userScripts.getScripts()
            const needUnregisterIds:string[] = []
            for (let i = 0; i < scripts.length; i++) {
                const sid = String(scripts[i].id)
                if (!scripts[i].code || !scripts[i].enabled) {
                    
                    needUnregisterIds.push(sid)
                    continue
                }
                
                if(scriptsTemp.find(i => i.id === sid)) {
                    chrome.userScripts.update([
                        {
                            id: sid,
                            matches: scripts[i].matches,
                            js: [
                                {
                                    code: scripts[i].code
                                }
                            ]
                        }
                    ])
                }else{
                    chrome.userScripts.register([
                        {
                            id: sid,
                            matches: scripts[i].matches,
                            js: [
                                {
                                    code: scripts[i].code
                                }
                            ]
                        }
                    ])
                }
                
            }
            chrome.userScripts.unregister({
                ids: needUnregisterIds
            })
            return ChromeWorker.getChromeResponse(true, undefined)
        } catch (error:any) {
            console.error(error)
            return ChromeWorker.getChromeResponse(false, undefined,error.message||'regist scripts error')
        }
    }

}