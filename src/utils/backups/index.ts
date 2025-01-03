import JSZip from "jszip";
import { DropboxUtils } from "./dropbox";
import { ProjectService } from "@/service/projects-api";
import { OptionsApi } from "@/service/options-api";
import { BACKUP_CONFIG_NAME, BACKUP_PROJECTS_NAME } from "./conf";

export namespace Backups {
    export const state = {
        type: 'dropbox' as BackupsType
    }
    let driver: BackupDriver | undefined
    export async function init(t: BackupsType) {
        state.type = t
        switch (t) {
            case 'dropbox':
                driver = new DropboxUtils()
                break;
            default:
                break;
        }
        await driver?.init()
    }

    export async function isAuth() {
        if (!driver) {
            throw new Error('driver is undefined')
        }
        return driver?.isAuth()
    }

    export async function auth() {
        return await driver?.auth()
    }

    export async function save() {
        if (!driver) {
            throw new Error('driver is undefined')
        }
        const info = await driver?.load()
        if (info) {
            await driver?.delete()
        }
        const zip = new JSZip();
        //项目
        const projects = await ProjectService.list()
        const projectsText = JSON.stringify(projects)
        const projectsBlob = new Blob([projectsText], { type: 'text/json' })
        zip.file(BACKUP_PROJECTS_NAME, projectsBlob)
        //配置
        const conf = (await OptionsApi.getConfig()) || {}
        const confText = JSON.stringify(conf)
        const confBlob = new Blob([confText], { type: 'text/json' })
        zip.file(BACKUP_CONFIG_NAME, confBlob)
        const blob = await zip.generateAsync({ type: "blob" })
        await driver?.save(blob)
    }

    export async function packBackup() {
        const zip = new JSZip();
        //项目
        const projects = await ProjectService.list()
        const projectsText = JSON.stringify(projects)
        const projectsBlob = new Blob([projectsText], { type: 'text/json' })
        zip.file(BACKUP_PROJECTS_NAME, projectsBlob)
        //配置
        const conf = (await OptionsApi.getConfig()) || {}
        const confText = JSON.stringify(conf)
        const confBlob = new Blob([confText], { type: 'text/json' })
        zip.file(BACKUP_CONFIG_NAME, confBlob)
        const blob = await zip.generateAsync({ type: "blob" })
        return blob
    }

    export async function unpackBackup(file: File) {
        const zip = new JSZip();
        await zip.loadAsync(file)
        let projects: ProjectItem[] = []
        let conf = {} as OptionsInfo
        for (const key in zip.files) {
            const file = zip.files[key]
            if (key == BACKUP_CONFIG_NAME) {
                conf = JSON.parse(await file.async('string'))
            } else if (key == BACKUP_PROJECTS_NAME) {
                projects = JSON.parse(await file.async('string'))
            }
        }
        return { projects, conf }
    }

    export async function load() {
        if (!driver) {
            throw new Error('driver is undefined')
        }
        const info = await driver?.load()
        if (!info) {
            return
        }
        const zip = new JSZip();
        await zip.loadAsync(info.file)
        let projects: ProjectItem[] = []
        let conf = {} as OptionsInfo
        for (const key in zip.files) {
            const file = zip.files[key]
            if (key == BACKUP_CONFIG_NAME) {
                conf = JSON.parse(await file.async('string'))
            } else if (key == BACKUP_PROJECTS_NAME) {
                projects = JSON.parse(await file.async('string'))
            }
        }
        return { projects, conf }
    }
}