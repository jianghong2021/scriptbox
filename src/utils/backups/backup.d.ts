interface BackupFile {
    file: Blob;
    id: string;
}
interface BackupDriver {
    name: string;
    init(): Promise<void>;
    auth(): Promise<string>;
    save(file: Blob): Promise<void>;
    load(): Promise<BackupFile | undefined>;
    isAuth(): Promise<boolean>;
    delete(): Promise<void>;
    getCacheKey(): string;
    getToken(hash: string): Promise<string | undefined | null>;
    getTokenExpires(hash: string): string | undefined | null;
}