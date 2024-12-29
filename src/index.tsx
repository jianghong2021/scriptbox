import './index.css'
import { render } from 'solid-js/web'
import Popup from './popup/Popup'
import Settings from './settings/Settings'
import { ComUtils } from './utils/Com'
const root = document.getElementById('root')

document.title = ComUtils.tr('app_name')
if(APP_ENV=='popup'){
    render(Popup, root!)
}else if(APP_ENV=='settings'){
    render(Settings, root!)
}
