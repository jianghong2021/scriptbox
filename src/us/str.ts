export namespace StrUtils {
    export function getNameFromUrl(url: string) {
        const tmp = url.split('/').pop()||'---';
        return tmp.replace(/[\.\?\=\&\%\:\,\;\!\@\#\$\^\*\(\)\+\~\`\{\}\[\]\|\<\>\'\"]/g, '');
    }
}