import { StrUtils } from "@/utils/str";
import { callChromeMethod } from "./com"
import { v4 as uuidv4 } from 'uuid';

const HandlerMap: { [key: string]: any } = {}
const MENUS_PREFIX = 'menu'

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
    return callChromeMethod<string>('getValue', { key, defaultValue })
}

export function setValue(key: string, value: string) {
    return callChromeMethod<string>('setValue', { key, value })
}

export function deleteValue(key: string) {
    return callChromeMethod<string>('deleteValue', { key })
}

export function listValues() {
    return callChromeMethod<string>('listValues', {})
}

//resourc
export function getResourceUrl(path: string) {
    return callChromeMethod<string>('getResourceUrl', { path })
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
export async function xmlHttpRequest(details: any) {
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
    window.postMessage({
        type: 'sript-box-addStyle',
        data: css
    })
}

//html tag|跨csp，可以注入外链js
export function addElement(tag: string, attributes: any) {
    window.postMessage({
        type: 'sript-box-addElement',
        data: { tag, attributes }
    })
}


initEvents()