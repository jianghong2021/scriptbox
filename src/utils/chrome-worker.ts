import { ProjectService } from "@/service/projects-api"

export class ChromeWorker {
    static settingTabID = 0
    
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
        chrome.userScripts.configureWorld({
            messaging: true
        });
        
        chrome.runtime.onMessage.addListener((message: ChromeMessage, sender, sendResponse) => {
            const func: any = Reflect.get(this, `_${message.type}`)
            if (func && typeof func === 'function') {
                func.call(this, message, sender.tab?.id).then(sendResponse)
            } else {
                sendResponse('unknown message type')
            }

            return true
        })

        chrome.action.onClicked.addListener(this.openSettings.bind(this))

        chrome.tabs.onRemoved.addListener(tabId => {
            if (tabId === ChromeWorker.settingTabID) {
                ChromeWorker.settingTabID = 0
            }
        })
    }

    

    async openSettings() {
        chrome.tabs.query({}, async function (tabs) {
            const targetUrl = chrome.runtime.getURL('/settings/index.html')
            let stTab: chrome.tabs.Tab | undefined
            for (const tab of tabs) {
                if (!tab.id) {
                    continue
                }
                if (tab.id === ChromeWorker.settingTabID) {
                    stTab = tab
                    break
                }

            }
            if (!stTab) {
                chrome.tabs.create({
                    url: targetUrl
                });
            } else {
                stTab.active = true
                chrome.tabs.update(stTab.id || ChromeWorker.settingTabID, {
                    active: true,
                })
            }

        });
    }

    async _setSettingTab(_msg: ChromeMessage, tabId?: number) {
        if (ChromeWorker.settingTabID === 0) {
            ChromeWorker.settingTabID = tabId || 0
        }
        return ChromeWorker.getChromeResponse(true, undefined)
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
            const needUnregisterIds: string[] = []
            for (let i = 0; i < scripts.length; i++) {
                const sid = String(scripts[i].id)
                if (scriptsTemp.find(i => i.id === sid)) {
                    if ((!scripts[i].code || !scripts[i].enabled)) {
                        needUnregisterIds.push(sid)
                        continue
                    }
                    await chrome.userScripts.update([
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
                } else {
                    await chrome.userScripts.register([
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
            await chrome.userScripts.unregister({
                ids: needUnregisterIds
            })
            return ChromeWorker.getChromeResponse(true, undefined)
        } catch (error: any) {
            return ChromeWorker.getChromeResponse(false, undefined, error.message || 'regist scripts error')
        }
    }

}