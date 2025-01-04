type BackupsType = 'dropbox' | 'local'
interface OptionsInfo {
    backups: {
        auto: boolean
        type: BackupsType
        autoTime: number
    }
}