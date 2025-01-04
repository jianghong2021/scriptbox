interface BackupFile {
    file: Blob;
    id: string;
}
interface BackupDriver {
    init(): Promise<void>;
    auth(): Promise<string>;
    save(file: Blob): Promise<void>;
    load(): Promise<BackupFile | undefined>;
    isAuth(): Promise<boolean>;
    delete(): Promise<void>;
    getCacheKey(): string;
}