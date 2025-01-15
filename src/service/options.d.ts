type BackupsType = 'dropbox' | 'local' | 'onedrive'
interface OptionsInfo {
    backups: {
        auto: boolean
        type: BackupsType
        autoTime: number
    }
}