import { db } from "./db";

export class LibrarieService {
    static async one(url: string) {
        return await db.libraries.where('url').equals(url).first()
    }

    static async save(data: Librarie) {
        const temp = await db.libraries.get(data.id);
        if (temp) {
            await db.libraries.update(data.id, {
                ...data
            })
        } else {
            await db.libraries.add(data)
        }
    }

    static async remove(url: string) {
        return db.libraries.where('url').equals(url).delete()
    }

    static clear(){
        return db.libraries.clear()
    }
}