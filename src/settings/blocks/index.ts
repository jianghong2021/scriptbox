import dom from './dom'
import colors from './colors'
import network from './net'
import * as Blockly from 'blockly/core';
import { JavascriptGenerator, javascriptGenerator } from 'blockly/javascript';
import * as coreBlocks from 'blockly/blocks';
import { registerFieldColour } from '@blockly/field-colour';
import { Tanslate } from './translate';
export namespace CustomBlocks {
    export function init() {
        Tanslate.tr(dom).forEach((item: any) => {
            Blockly.Blocks[item.key] = {
                init: function (this: any) {
                    this.jsonInit(item);
                }
            }
        })
        Tanslate.tr(colors).forEach((item: any) => {
            Blockly.Blocks[item.key] = {
                init: function (this: any) {
                    this.jsonInit(item);
                }
            }
        })

        Tanslate.tr(network).forEach((item: any) => {
            Blockly.Blocks[item.key] = {
                init: function (this: any) {
                    this.jsonInit(item);
                }
            }
        })

        initGenerator()
        registerFieldColour()
    }

    export function getCoreBlocks() {
        const ar: Blockly.utils.toolbox.ToolboxItemInfo[] = []
        for (const key in coreBlocks) {
            if (key === 'blocks') {
                continue
            }
            if (key === 'variablesDynamic') {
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
            ar.push(item)
        }
        const domBlocks = {
            kind: 'category',
            name: Blockly.Msg['dom'],
            contents: [] as any[]
        }
        dom.forEach((item: any) => {
            domBlocks.contents.push({
                kind: 'block',
                type: item.key
            })
        })

        const colorsBlocks = {
            kind: 'category',
            name: Blockly.Msg['colors'],
            contents: [] as any[]
        }
        colors.forEach((item: any) => {
            colorsBlocks.contents.push({
                kind: 'block',
                type: item.key
            })
        })

        const netBlocks = {
            kind: 'category',
            name: Blockly.Msg['network'],
            contents: [] as any[]
        }
        network.forEach((item: any) => {
            netBlocks.contents.push({
                kind: 'block',
                type: item.key
            })
        })
        ar.push(colorsBlocks,domBlocks,netBlocks)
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

    function initGenerator() {
        // color
        javascriptGenerator.forBlock['colour_picker'] = function (block: Blockly.Block) {
            return block.getFieldValue('COLOUR');
        }
        javascriptGenerator.forBlock['colour_random'] = function () {
            const num = Math.floor(Math.random() * 0x1000000);
            return '#' + ('00000' + num.toString(16)).substr(-6);
        }
        //dom
        javascriptGenerator.forBlock['element_style'] = function (block: Blockly.Block) {
            return block.getFieldValue('value');
        }
        javascriptGenerator.forBlock['element_attribute'] = function (block: Blockly.Block) {
            const val = block.getFieldValue('value').trim();
            return val
        }
        javascriptGenerator.forBlock['element_selector'] = function (block: Blockly.Block, generator: JavascriptGenerator) {
            const t = block.getFieldValue('type');
            const attribute = generator.statementToCode(block, 'attribute');
            const val =generator.valueToCode(block, 'value',0);
            if (t === 'css') {
                return `${val}`
            } else {
                return `[${attribute}=${val}]`
            }
        }
        javascriptGenerator.forBlock['get_element'] = function (block: Blockly.Block, generator: JavascriptGenerator) {
            const val = generator.statementToCode(block, 'condition');
            return `document.querySelector(${val.trim()})`;
        }
        javascriptGenerator.forBlock['set_element'] = function (block: Blockly.Block, generator: JavascriptGenerator) {
            const element = generator.statementToCode(block, 'element');
            const attribute = generator.statementToCode(block, 'attribute');

            const value = block.getFieldValue('value');
            return `${element}.${attribute} = ${value};`
        }
    }
}