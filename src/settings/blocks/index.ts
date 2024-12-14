import { Network } from './net'
import * as Blockly from 'blockly/core';
import * as coreBlocks from 'blockly/blocks';
import { registerFieldColour } from '@blockly/field-colour';
import { Colors } from './colors';
import { Dom } from './dom';
import { Lists } from './lists';
import { Funcs } from './funcs';
import { Utils } from './utils';
import { WebCanvas } from './canvas';
import { Variables } from './variables';

const FilterModuls = ['blocks', 'variablesDynamic','variables', 'procedures']
export namespace CustomBlocks {
    export function init() {
        Variables.init()
        Lists.init()
        Dom.init()
        Colors.init()
        Network.init()
        Funcs.init()
        Utils.init()
        WebCanvas.init()
        registerFieldColour()
    }

    export function getCoreBlocks() {
        const ar: Blockly.utils.toolbox.ToolboxItemInfo[] = []
        for (const key in coreBlocks) {
            if (FilterModuls.includes(key)) {
                continue
            }
            const item = {
                kind: 'category',
                name: Blockly.Msg[key],
                contents: [] as any[]
            }
            const itemBlocks = Reflect.get(coreBlocks, key)
            if (typeof itemBlocks !== 'object') {
                continue
            }
            for (const k in itemBlocks.blocks) {

                item.contents.push({
                    kind: 'block',
                    type: k
                })
            }
            if (key === 'lists') {
                const listsBlocks = Lists.getTools()
                item.contents.unshift(...listsBlocks.contents)
            }
            ar.push(item)
        }
        ar.push(...[
            Colors.getTools(),
            Utils.getTools(),
            Variables.getTools(),
            Dom.getTools(),
            WebCanvas.getTools(),
            Network.getTools(),
            Funcs.getTools()
        ])
        return ar
    }

    export async function setCustonLocale(locale: string) {
        try {
            const data = await import(`@/locales/${locale}.json`);
            for (const key in data.default) {
                Blockly.Msg[key] = data.default[key]
            }

        } catch (_error) {
            console.log('load locale error', locale)
        }

        return Blockly.Msg
    }
}