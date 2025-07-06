import { CacheUtils } from "@/utils/cache"
import { v4 as uuidv4 } from 'uuid';
const LOCAL_CACHE_KEY = 'sd-projects'
export class ProjectService {
    static async list(kw?: string): Promise<ProjectItem[]> {
        const temp: ProjectItem[] = await CacheUtils.get(LOCAL_CACHE_KEY)
        if (temp) {
            if (!kw) {
                return temp
            }
            return temp.filter(p => p.name?.includes(kw) || p.description?.includes(kw) || p.author?.includes(kw))
        } else {
            return []
        }
    }

    static getId() {
        return uuidv4()
    }

    static async one(id: string): Promise<ProjectItem | undefined> {
        const temp = await ProjectService.list()
        return temp.find(item => item.id == id)
    }

    static async save(data: ProjectItem) {
        const temp = await ProjectService.list()
        const index = temp.findIndex(item => item.id === data.id)
        if (index > -1) {
            temp.splice(index, 1, data)
        } else {
            temp.push(data)
        }
        await CacheUtils.set(LOCAL_CACHE_KEY, temp, -1)
    }

    static async saveAll(data: ProjectItem[]) {
        await CacheUtils.set(LOCAL_CACHE_KEY, [...data], -1)
    }

    static async remove(id: string) {
        const temp = await this.list()
        const index = temp.findIndex(item => item.id === id)
        if (index > -1) {
            temp.splice(index, 1)
            await this.saveAll(temp)
        }
    }

    static async plugins(id: string) {
        const temp = await this.list()
        return temp.filter(item => item.enabled && item.type === 'editorPlugin' && item.id !== id)
    }
}