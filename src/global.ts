export function backupAuth(hash: string) {
    window.opener?.postMessage({ type: 'backupAuth', hash }, '*')
}