
export class UserScriptWorker {
    static GM_ID = 'GM_'
    constructor() {
        this.initEvents()
        this.registerGM()
    }
    static init() {
        return new UserScriptWorker()
    }

    private initEvents() {
        chrome.runtime.onUserScriptMessage.addListener((message: ChromeMessage, sender, sendResponse) => {
            const func: any = Reflect.get(this, `_${message.type}`)
            if (func && typeof func === 'function') {
                func.call(this, message, sender.tab?.id).then(sendResponse)
            } else {
                sendResponse('unknown message type')
            }
            return true
        })
    }

    getChromeResponse(state: boolean, data: any, message?: any) {
        const res: ChromeResponse = {
            state,
            data,
            message
        }

        return res
    }

    private registerGM() {
        chrome.userScripts.register([
            {
                id: UserScriptWorker.GM_ID,
                matches: ['*://*/*'],
                js: [
                    {
                        file: './gm.js'
                    }
                ]
            }
        ])
    }

    async _GM_info() {
        return this.getChromeResponse(true,{
            uuid: chrome.runtime.id,
            version: chrome.runtime.getManifest().version
        })
    }
}