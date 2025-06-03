type BackupsType = 'dropbox' | 'local' | 'onedrive' | 'googledrive' | 'aliyundrive'
interface OptionsInfo {
    backups: {
        auto: boolean
        type: BackupsType
        autoTime: number
    },
    autoUpdateScripts: boolean
}