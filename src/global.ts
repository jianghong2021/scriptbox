export function backupAuth(hash: string) {
    window.opener?.postMessage({ type: 'backupAuth', hash }, '*')
}

export function installScript(url: string) {
    window.postMessage({ type: 'installDogScript', data: encodeURIComponent(url) }, '*')
}

(window.external as any)['dog'] = {
    backupAuth,
    installScript,
}