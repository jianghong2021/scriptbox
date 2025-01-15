type BackupsType = 'dropbox' | 'local' | 'onedrive' | 'googledrive'
interface OptionsInfo {
    backups: {
        auto: boolean
        type: BackupsType
        autoTime: number
    }
}