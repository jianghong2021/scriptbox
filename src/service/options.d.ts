type BackupsType = 'dropbox' | 'local' | 'oneDrive'
interface OptionsInfo {
    backups: {
        auto: boolean
        type: BackupsType
        autoTime: number
    }
}