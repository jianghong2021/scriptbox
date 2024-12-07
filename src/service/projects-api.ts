import { CacheUtils } from "@/utils/cache"

const LOCAL_CACHE_KEY = 'sd-projects'
export class ProjectService {
    static async list(): Promise<ProjectItem[]> {
        const temp = await CacheUtils.get(LOCAL_CACHE_KEY)
        if (temp) {
            return temp
        } else {
            return []
        }
    }

    static async one(id: number): Promise<ProjectItem | undefined> {
        const temp = await ProjectService.list()
        return temp.find(item => item.id == id)
    }

    static async save(data: ProjectItem) {
        const temp = await ProjectService.list()
        const index = temp.findIndex(item => item.id === data.id)
        if (index > -1) {
            temp.splice(index, 1, data)
        }else{
            temp.push(data)
        }
        await CacheUtils.set(LOCAL_CACHE_KEY, temp, -1)
    }

    static async saveAll(data: ProjectItem[]) {
        await CacheUtils.set(LOCAL_CACHE_KEY, [...data], -1)
    }

    static async remove(id: number) {
        const temp = await this.list()
        const index = temp.findIndex(item => item.id === id)
        if (index > -1) {
            temp.splice(index, 1)
            await this.saveAll(temp)
        }
    }
}