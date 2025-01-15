interface BackupFile {
    file: Blob;
    id: string;
}
interface BackupDriver {
    name: string;
    init(): Promise<void>;
    auth(): Promise<string>;
    cancelAuth(): Promise<void>;
    save(file: Blob): Promise<void>;
    load(): Promise<BackupFile | undefined>;
    isAuth(): Promise<boolean>;
    delete(): Promise<void>;
    getCacheKey(): string;
    getToken(hash: string): Promise<string | undefined | null>;
    getCode(hash: string): Promise<string | undefined | null>;
    getTokenExpires(hash: string): string | undefined | null;
    getTokenWithCode(code: string, hash: string): Promise<string | undefined | null>;
}