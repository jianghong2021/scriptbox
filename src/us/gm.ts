import { StrUtils } from "@/utils/str";
import { callChromeMethod, callContentMethodSync } from "./com"
import { v4 as uuidv4 } from 'uuid';
import { ScriptResource } from "./resource";
import { unsafeWindow } from "./unsafe-window";

Reflect.set(window,'unsafeWindow',unsafeWindow);

const HandlerMap: { [key: string]: any } = {};
const MENUS_PREFIX = 'menu';

function callHandlerFunc(key: string, data: any) {
    if (typeof HandlerMap[key] === 'function') {
        return HandlerMap[key](data)
    }
}

function initEvents() {
    callChromeMethod('clearMenus');
    chrome.runtime.onMessage.addListener((e: ChromeMessage) => {
        if (e.type.includes(MENUS_PREFIX)) {
            const id = e.type.replace(MENUS_PREFIX + '_', '');
            callHandlerFunc(id, e.data);
        }
    })
}

initEvents()

// GM_*
export function compatibleGM_x() {
    const win = window as any
    if (typeof win.GM !== 'object') {
        return
    }
    const keys = Reflect.ownKeys(win.GM);
    for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        if (typeof k !== 'string' || k === 'compatibleGM_x') {
            continue
        }
        const gk = `GM_${k}`;
        Reflect.set(win, gk, win.GM[k]);
    }
    delete win.GM['compatibleGM_x'];
}

// cache
export function getValue(key: string, defaultValue?: string) {
    const caches: ScriptResourceInfo[] = DogruntimeData['caches'] || [];
    const val = caches.find(s => {
        return s.key === key
    });
    return val || defaultValue
}

export function setValue(key: string, value: string) {
    const id = GM.info.uuid;
    const resourc = new ScriptResource(id);
    return resourc.setCache(key, value)
}

export function deleteValue(key: string) {
    const id = GM.info.uuid;
    const resourc = new ScriptResource(id);
    return resourc.removeCache(key)
}

export function listValues() {
    const caches: ScriptResourceInfo[] = DogruntimeData['caches'] || [];
    return caches
}

//resourc
export function getResourceText(name: string) {
    const resources: ScriptResourceInfo[] = DogruntimeData['resources'] || [];
    const res = resources.find(s => {
        return s.key === name
    });
    return res?.data.toString()
}

export function getResourceUrl(name: string) {
    const resources: ScriptResourceInfo[] = DogruntimeData['resources'] || [];
    const res = resources.find(s => {
        return s.key === name
    });
    if(!res){
        return
    }
    if (typeof res.data === 'string') {
        const blob = new Blob([res.data]);
        return URL.createObjectURL(blob);
    } else if (res.data instanceof Blob) {
        return URL.createObjectURL(res.data);
    }
    
}

//tabs
export function openInTab(url: string, _options: any) {
    return callChromeMethod<string>('openInTab', { url })
}

//notification
export function notification(text: string, title?: string, image?: string, _onclick?: () => void) {
    return callChromeMethod<string>('notification', { text, title, image })
}

//command
export function registerMenuCommand(caption: string, commandFunc: () => void, _accessKey?: string) {
    const cid = uuidv4();
    HandlerMap[cid] = commandFunc;
    callChromeMethod<string>('registerMenuCommand', { cid, caption });
    return cid
}

export function unregisterMenuCommand(id: string) {
    callChromeMethod('unregisterMenuCommand', id)
}

//clipboard
export function setClipboard(text: string) {
    return callChromeMethod<string>('setClipboard', { text })
}

//xhr
export async function httpRequest(details: any) {
    const { onerror, onload, responseType } = details
    try {
        const res = await callChromeMethod<any>('xmlHttpRequest', details)
        if (responseType === 'arraybuffer') {
            res.content = StrUtils.base64ToArrayBuffer(res.content)
        } else if (responseType === 'blob') {
            const buff = StrUtils.base64ToArrayBuffer(res.content)
            res.content = new Blob([buff])
        }
        if (typeof onload === 'function') {
            onload(res)
        }
        return res
    } catch (error) {
        if (typeof onerror === 'function') {
            onerror(error)
        }
        return Promise.reject(error)
    }
}

//css
export function addStyle(css: string) {
    return callContentMethodSync<HTMLStyleElement>('addStyle', { css })
}

//html tag|跨csp，可以注入外链js
export function addElement(tag: string, attributes: any) {
    return callContentMethodSync<HTMLElement>('addElement', { tag, attributes })
}

export function test() {
    const res = callContentMethodSync('hello')
    console.log(res)
}

export async function test1() {
    const res = await callChromeMethod('hello')
    console.log(res)
}