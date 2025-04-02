import { OptionsApi } from "@/service/options-api";
import { ProjectService } from "@/service/projects-api";

/**
 * 更新脚本
 * @returns 
 */
export async function checkAndUpdateScripts() {
    console.log('checkAndUpdateScripts')
    const conf = await OptionsApi.getConfig().catch(() => undefined);
    if (conf && conf.autoUpdateScripts === false) {
        return
    }
    const data = await ProjectService.list().catch(() => []);
    if (data.length === 0) {
        return
    }
    for (const item of data) {
        updateScriptForVersion(item)
    }
}

function updateScriptForVersion(item: ProjectItem) {
    if (!item.url) {
        return
    }
    fetch(`${item.url}?v=${item.version}`).then(res => res.json()).then(data => {
        if (data.code === 200) {
            return fetch(data.url)
        } else {
            return Promise.reject(data.msg)
        }
    }).then(res => res.json()).then(data => {
        Object.assign(item, data)
        ProjectService.save(item)
    }).catch(err => console.error(err))
}