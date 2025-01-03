type BackupsType = 'dropbox'
interface OptionsInfo {
    backups:{
        enable: boolean
        type: BackupsType
    }
}