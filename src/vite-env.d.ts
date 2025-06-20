/// <reference types="vite/client" />
declare const APP_ENV: 'popup' | 'background' | 'settings' | 'content';
declare module '@blockly/theme-dark';
declare module 'grapesjs/locale/zh'

interface Window {
    dogEditor: {
        usePlugin: (plugin: BlocklyPlugin) => void,
        getValue: (block: Blockly.Block, generator: JavascriptGenerator, name: string) => string | undefined,
        getLines: (block: Blockly.Block, generator: JavascriptGenerator, name: string) => string
        setEditorDoc: (doc: string) => void,
        setCache: (key: string, value: string) => void,
        getCache: (key: string) => Promise<string>
        programmingType:ProjectItemProgrammingType
        openLink: (url: string) => void
    }
}