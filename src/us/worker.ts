import { ProjectService } from "@/service/projects-api"
import { CacheUtils } from "@/utils/cache"
import { ChromeWorker } from "@/utils/chrome-worker"
import { ComUtils } from "@/utils/Com"
import { StrUtils } from "@/utils/str"
import JSZip from "jszip"
import { getResourceSuffix } from "./com"
import { LibrarieService } from "@/service/libraries-api"

const MENUS_PREFIX = 'menu'

export class UserScriptWorker {
    static GM_CACHE_PREFIX = 'gm-'
    bgWorker: ChromeWorker
    static MAIN_SCRIPT_PREFIX = 'script-dog-'
    static GLOBAL_FUNC_PREFIX = 'SD_'
    static MAX_RETRY = 3
    private subscriptMap: string[] = []
    constructor(w: ChromeWorker) {
        this.bgWorker = w
        this.initEvents()
        this.registOrUpdateScripts()
    }
    static init(w: ChromeWorker) {
        return new UserScriptWorker(w)
    }

    private initEvents() {
        chrome.runtime.onUserScriptMessage.addListener((message: ChromeMessage, sender, sendResponse) => {
            const func: any = Reflect.get(this, `_${message.type}`)
            if (func && typeof func === 'function') {
                func.call(this, message, sender.tab).then(sendResponse)
            } else {
                sendResponse('unknown message type')
            }
            return true
        })

        //右键菜单
        chrome.contextMenus.onClicked.addListener((info) => {
            const id = String(info.menuItemId);
            if (this.subscriptMap.includes(id)) {
                ComUtils.sendMessageForTabs({
                    type: id,
                    data: undefined
                })
            }
        });
    }

    getChromeResponse(state: boolean, data: any, message?: any) {
        const res: ChromeResponse = {
            state,
            data,
            message
        }

        return res
    }
    private getTemplates(templates: { [key: string]: string }) {
        const ar: string[] = []
        for (const key in templates) {
            const eventDispatch = `Dog.registerEvents();`
            const code = `const get_${key} = (args={}) => {${eventDispatch}\n return \`${templates[key]}\`}`
            ar.push(code)
        }
        return ar
    }
    /**
     * 生成代码
     * @param script 
     * @returns 
     */
    async getCode(script: ProjectItem) {
        const info = {
            version: script.version,
            uuid: script.id,
            description: script.description,
            name: script.name,
            matches: script.matches,
            author: script.author,
            dogVersion: chrome.runtime.getManifest().version
        }
        const module: string[] = []

        if (script.useDog) {
            const dog = ComUtils.getResourceUrl('/scripts/dog.js')
            const dogCode = await fetch(dog).then(res => res.text())
            module.push(dogCode.replace('\n', ''))
            module.push('Dog.init();')
            // 添加模板
            const tmps = this.getTemplates(script.templates)
            if (tmps.length > 0) {
                module.push(tmps.join(';'))
            }
        }

        if (script.useGM) {
            const gm = ComUtils.getResourceUrl('/scripts/gm.js');
            const gmCode = await fetch(gm).then(res => res.text());
            module.push(gmCode)
            module.push(`GM.info = ${JSON.stringify(info)};`);
            module.push('GM.compatibleGM_x();')
        }
        // 处理依赖库
        const requires = script.requires || [];
        const libs: string[] = []
        for (const lib of requires) {
            let libObj = await LibrarieService.one(lib);
            if (libObj) {
                //有缓存
                libs.push(libObj.code)
                continue
            }

            const libCode = await ComUtils.fetchWithTimeout(lib, {
                method: 'GET',
            }, 6000)
                .then(res => res.text()).catch(e => console.log(e))
            if (!libCode) {
                script.error = 'fetch error: ' + lib;
                throw Error(script.error);
            }
            //缓存
            LibrarieService.save({
                id: ProjectService.getId(),
                url: lib,
                code: libCode,
            })
            libs.push(libCode)
        }

        const coreCode = `${module.join(';')}\n${libs.join('\n')}\n${script.code}\n typeof main === 'function' && main();`
        return `(function(){\n${coreCode}\n})();`

    }

    /**
     * 注册或更新用户脚本
     * @returns 
     */
    async registOrUpdateScripts() {
        try {
            if (!chrome.userScripts) {
                throw new Error('need developer mode')
            }
            const scripts = await ProjectService.list()

            //取消注册的脚本
            await chrome.userScripts.unregister()

            const tempScripts = scripts.filter(s => s.enabled && s.code.trim() && s.type === 'content')

            const validScripts: chrome.userScripts.RegisteredUserScript[] = []
            for (const s of tempScripts) {
                const code = await this.getCode(s).catch((e: Error) => e);
                s.lastTime = Date.now()
                if (typeof code !== 'string') {
                    // 生成代码失败
                    s.error = code.message;
                    ProjectService.save(s);
                    console.log(code.message)
                    continue
                } else {
                    s.error = undefined
                    ProjectService.save(s)
                }
                validScripts.push({
                    id: s.id,
                    matches: s.matches,
                    includeGlobs: s.include,
                    excludeMatches: s.exclude,
                    runAt: s.runAt,
                    js: [
                        {
                            code
                        }
                    ]
                });

            }
            // 注册脚本
            chrome.userScripts.register(validScripts)
            return this.getChromeResponse(true, undefined)
        } catch (error: any) {
            console.log(error)
            return this.getChromeResponse(false, undefined, error.message || 'regist scripts error')
        }
    }

    async _getValue(message: ChromeMessage) {
        const { key, defaultValue } = message.data
        const val = await CacheUtils.get(UserScriptWorker.GM_CACHE_PREFIX + key)
        if (val === undefined || val === null) {
            return this.getChromeResponse(true, defaultValue)
        }
        return this.getChromeResponse(true, val)
    }

    async _setValue(message: ChromeMessage) {
        const { key, value } = message.data
        await CacheUtils.set(UserScriptWorker.GM_CACHE_PREFIX + key, value)
        return this.getChromeResponse(true, undefined)
    }

    async _deleteValue(message: ChromeMessage) {
        const { key } = message.data
        await CacheUtils.remove(UserScriptWorker.GM_CACHE_PREFIX + key)
        return this.getChromeResponse(true, undefined)
    }

    async _listValues() {
        return this.getChromeResponse(true, [])
    }

    async _getResourceUrl(message: ChromeMessage) {
        const { path } = message.data
        return this.getChromeResponse(true, ComUtils.getResourceUrl(path))
    }

    async _openInTab(message: ChromeMessage) {
        const { url } = message.data
        await chrome.tabs.create({ url })
        return this.getChromeResponse(true, undefined)
    }

    async _notification(message: ChromeMessage) {
        const { title, text, image } = message.data
        const defaultIcon = ComUtils.getResourceUrl('/logo.png')
        chrome.notifications.create({
            message: text || '',
            iconUrl: image || defaultIcon,
            title: title || 'script dog notification',
            type: image ? 'image' : 'basic'
        })
        return this.getChromeResponse(true, undefined)
    }

    async _registerMenuCommand(message: ChromeMessage) {
        const { cid, caption } = message.data
        const id = MENUS_PREFIX + '_' + cid;
        chrome.contextMenus.create({
            parentId: 'scriptBox',
            id,
            title: caption
        })
        this.subscriptMap.push(id);
        return this.getChromeResponse(true, undefined)
    }

    async _unregisterMenuCommand(message: ChromeMessage) {
        const id = MENUS_PREFIX + '_' + message.data;

        chrome.contextMenus.remove(id);
        const index = this.subscriptMap.findIndex(s => s === id);
        this.subscriptMap.splice(index, 1);
        return this.getChromeResponse(true, undefined)
    }

    async _clearMenus() {
        for (const id of this.subscriptMap) {
            chrome.contextMenus.remove(id);
        }
        this.subscriptMap = []
        return this.getChromeResponse(true, undefined)
    }

    async _setClipboard(message: ChromeMessage) {
        const { text } = message.data
        await navigator.clipboard.writeText(text)
        return this.getChromeResponse(true, undefined)
    }

    async _xmlHttpRequest(message: ChromeMessage) {
        const {
            method,
            data,
            headers,
            responseType,
            url,
        } = message.data
        let targetUrl = url
        const init = {
            method,
            headers: {},
        }

        if (method === 'GET' && data) {
            targetUrl += '?' + StrUtils.queryToString(data)
        } else if (data instanceof File) {
            const form = new FormData()
            form.append('image', data)
            Reflect.set(init, 'body', form)
        } else {
            const rowBody = typeof data === 'object' ? JSON.stringify(data) : data
            Reflect.set(init, 'body', rowBody)
        }
        if (headers && typeof headers === 'object') {
            for (const k in headers) {
                Reflect.set(init.headers, k, headers[k])
            }
        }
        const response = {
            readyState: 0,
            responseText: '',
            status: 0,
            content: undefined as any,
            statusText: ''
        }
        try {
            const res = await fetch(targetUrl, init)
            response.readyState = 4
            response.status = res.status
            response.statusText = res.statusText
            if (responseType === 'string') {
                response.responseText = await res.text()
            } else {
                const temp = await res.arrayBuffer()
                response.content = StrUtils.arrayBufferToBase64(temp)
            }
            return this.getChromeResponse(true, response)
        } catch (error: any) {
            return this.getChromeResponse(true, error.message || 'net error')
        }
    }

    async _openSettings() {
        await this.bgWorker._openSettings()
        return this.getChromeResponse(true, undefined)
    }

    async _downloadFile(message: ChromeMessage) {
        const { url, filename } = message.data
        chrome.downloads.download({
            url,
            filename: filename || 'myFile',
            saveAs: true
        });
        return this.getChromeResponse(true, undefined)
    }

    async _downloadAll(message: ChromeMessage) {
        const ar: ResourceInfo[] = message.data
        const zip = new JSZip();
        for (let i = 0; i < ar.length; i++) {
            try {
                const res = ar[i];
                const suffix = getResourceSuffix(res)
                const resp = await fetch(res.url)
                const data = resp.blob()
                zip.file(res.name + suffix, data)
            } catch (error) {
                console.log(error)
            }
        }
        const filename = 'resources.zip'
        const blob = await zip.generateAsync({ type: "blob" })
        const file = new File([blob], filename, { type: "application/zip" })
        const url = URL.createObjectURL(file)
        chrome.downloads.download({
            url,
            filename,
            saveAs: true
        });
        return this.getChromeResponse(true, undefined)
    }

    async _desktopCapture(message: ChromeMessage, targetTab: chrome.tabs.Tab) {
        const sources = message.data
        return new Promise((resolve) => {
            try {
                const desktopMediaRequestId = chrome.desktopCapture.chooseDesktopMedia(sources, targetTab, (streamId) => {
                    const res = this.getChromeResponse(true, { streamId, desktopMediaRequestId })
                    resolve(res)
                })
            } catch (error: any) {
                const res = this.getChromeResponse(false, undefined, error.message)
                resolve(res)
            }
        })
    }

    async _cancelDesktopCapture(message: ChromeMessage) {
        const desktopMediaRequestId = message.data
        try {
            chrome.desktopCapture.cancelChooseDesktopMedia(desktopMediaRequestId)
            console.log('cancelDesktopCapture', desktopMediaRequestId)
            return this.getChromeResponse(true, undefined)
        } catch (error: any) {
            return this.getChromeResponse(false, undefined, error.message)
        }
    }

    async _addStyle(message: ChromeMessage) {
        const tabId = await ComUtils.getActiveTable();
        if (!tabId) {
            return this.getChromeResponse(false, undefined, 'add err')
        }
        await chrome.scripting.insertCSS({
            css: message.data,
            target: {
                tabId
            }
        })
        this.getChromeResponse(true, undefined)
    }
}