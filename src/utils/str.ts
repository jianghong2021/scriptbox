export namespace StrUtils {
    export function getNameFromUrl(url: string) {
        return url.split('/').pop()||'---';
    }

    export function queryToString(query: any) {
        if (!query) {
            return ''
        }
        if (typeof query !== 'object') {
            return ''
        }
        return Object.keys(query).map(key => {
            if (query[key] === null || query[key] === '' || query[key] === undefined || query[key] === 'undefined') {
                return ''
            }
            if (typeof query[key] === 'object' && query[key]?.length) {
                return `${key}=${JSON.stringify(query[key])}`
            }
            return `${key}=${query[key]}`
        }).filter(item => item.trim() !== '').join('&')
    }
}