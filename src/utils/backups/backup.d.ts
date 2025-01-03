interface BackupDriver {
    init(): Promise<void>;
    auth(): Promise<void>;
    save(file: Blob): Promise<void>;
    load(): Promise<Blob>;
}