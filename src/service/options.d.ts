type BackupsType = 'dropbox' | 'local'
interface OptionsInfo {
    backups: {
        enable: boolean
        type: BackupsType
    }
}