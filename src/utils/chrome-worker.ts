import { ProjectService } from "@/service/projects-api"
import { UserScriptWorker } from "@/us/worker"

export class ChromeWorker {
    static settingTabID = 0
    userWorker: UserScriptWorker
    constructor() {
        this.initEvents()
        this.userWorker = UserScriptWorker.init(this)
    }
    static init() {
        const worker = new ChromeWorker()
        return worker
    }
    private initEvents() {
        chrome.userScripts.configureWorld({
            messaging: true
        });

        chrome.runtime.onMessage.addListener((message: ChromeMessage, sender, sendResponse) => {
            if(message.type === 'openSidePanel' && sender.tab) {
                chrome.sidePanel.open({
                    windowId: sender.tab?.windowId
                })
                chrome.runtime.sendMessage({ type: 'side-panel-reload-script' })
                .catch(console.log)
                console.log('open side panel')
                sendResponse(ChromeWorker.getChromeResponse(true, undefined))
                return true
            }
            const func: any = Reflect.get(this, `_${message.type}`)
            if (func && typeof func === 'function') {
                func.call(this, message, sender.tab).then(sendResponse)
            } else {
                const userFunc: any = Reflect.get(this.userWorker, `_${message.type}`)
                if (userFunc && typeof userFunc === 'function') {
                    userFunc.call(this.userWorker, message, sender.tab).then(sendResponse)
                } else {
                    sendResponse(ChromeWorker.getChromeResponse(false, undefined,`unknown message type: ${message.type}`))
                }
            }

            return true
        })

        //安装时
        chrome.runtime.onInstalled.addListener(() => {
            chrome.contextMenus.create({
                id: 'openSettings',
                title: chrome.i18n.getMessage('app_name'),
                contexts: ['all']
            });
            this.openSettings()
        });

        //右键菜单
        chrome.contextMenus.onClicked.addListener((info) => {
            if (info.menuItemId === 'openSettings') {
                this.openSettings()
            }
        });

        //标签管理
        chrome.action.onClicked.addListener(this.openSettings.bind(this))
        chrome.tabs.onRemoved.addListener(tabId => {
            if (tabId === ChromeWorker.settingTabID) {
                ChromeWorker.settingTabID = 0
            }
        })

    }

    async registerContentScript() {
        const scripts = await chrome.scripting.getRegisteredContentScripts()

        const globalScript = scripts.find(script => script.id === "global")
        if (globalScript) {
            chrome.scripting.updateContentScripts([
                {
                    matches: ['*://*/*'],
                    js: ['global.js'],
                    runAt: 'document_start',
                    world: 'MAIN',
                    id: "global"
                }
            ])
        } else {
            chrome.scripting.registerContentScripts([
                {
                    matches: ['*://*/*'],
                    js: ['global.js'],
                    runAt: 'document_start',
                    world: 'MAIN',
                    id: "global"
                }
            ])
        }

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

    async _updateScripts() {
        await this.userWorker.registOrUpdateScripts()
        return ChromeWorker.getChromeResponse(true, undefined)
    }

    async _version() {
        return ChromeWorker.getChromeResponse(true, chrome.runtime.getManifest().version)
    }

    async _isDev() {
        try {
            return ChromeWorker.getChromeResponse(true, chrome.userScripts !== undefined)
        } catch (error) {
            return ChromeWorker.getChromeResponse(true, false)
        }
    }

    async _runScript(message: ChromeMessage) {
        const { id } = message.data
        const scripts = await ProjectService.list()
        const script = scripts.find(s => s.id === id)
        if (!script) {
            return ChromeWorker.getChromeResponse(false, undefined, 'script not found')
        }
        try {
            if (script.type === 'sidePanel') {
                await chrome.sidePanel.setOptions({
                    path: chrome.runtime.getURL('/scripts.html?id=' + script.id),
                    enabled: true
                })
                return ChromeWorker.getChromeResponse(true, chrome.windows.WINDOW_ID_CURRENT)
            }
            const info = script.window
            const win = await chrome.windows.create({
                url: chrome.runtime.getURL('/scripts.html?id=' + id),
                left: Number(info?.left || 0) || undefined,
                top: Number(info?.top || 0) || undefined,
                width: Number(info?.width || 300),
                height: Number(info?.height || 450),
                type: 'popup',
            })

            return ChromeWorker.getChromeResponse(true, win.id)
        } catch (error) {
            return ChromeWorker.getChromeResponse(false, undefined, 'run script error')
        }
    }

    async _getScript(message: ChromeMessage) {
        const { id } = message.data
        const scripts = await ProjectService.list()
        const script = scripts.find(s => s.id === id)
        if (!script) {
            return ChromeWorker.getChromeResponse(false, undefined, 'script not found')
        }
        const code = await this.userWorker.getCode(script)
        return ChromeWorker.getChromeResponse(true, {
            info: script.window,
            title: script.name,
            code
        })
    }
}