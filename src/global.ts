export function backupAuth(hash: string) {
    window.opener?.postMessage({ type: 'backupAuth', hash }, '*')
}

export function installScript(url: string) {
    window.postMessage({ type: 'installDogScript', data: encodeURIComponent(url) }, '*')
}

function addElement(tag: string, attributes: any) {
    const el = document.createElement(tag);
    if (typeof attributes === 'object') {
        for (const k in attributes) {
            Reflect.set(el,k,attributes[k]);
        }
    }

    document.body.appendChild(el)
}

function addStyle(css:string){
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
}

function scriptBoxHandler(e: MessageEvent) {
    const {type,data} = e.data;
    switch(type){
        case 'sript-box-addElement':
            addElement(data.tag,data.attributes);
            break
        case 'sript-box-addStyle':
            addStyle(data);
            break
    }
}

window.addEventListener('message', scriptBoxHandler);
(window.external as any)['dog'] = {
    backupAuth,
    installScript,
};
