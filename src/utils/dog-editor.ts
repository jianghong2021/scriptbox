import { javascriptGenerator } from "blockly/javascript";
import * as Blockly from 'blockly/core';

export namespace DogEditor {
    export const blockPlugins: BlocklyPlugin[] = []
    export function init() {
        
    }

    export function usePlugin(plugin: BlocklyPlugin) {
        const index = blockPlugins.indexOf(plugin)
        if (index > -1) {
            blockPlugins.splice(index, 1)
        }
        console.log('usePlugin', plugin.name)
        blockPlugins.push(plugin)
    }

    export function getPluginTools() {
        const tools: any[] = []
        for (const plugin of blockPlugins) {
            tools.push(getTools(plugin))
        }
        return tools
    }

    function getTools(plugin: BlocklyPlugin) {
        const blocks = {
            kind: 'category',
            name: plugin.name,
            "colour": plugin.colour,
            contents: [] as any[]
        }
        plugin.blocks.forEach((item: any) => {
            blocks.contents.push({
                kind: 'block',
                type: item.key
            })
        })

        return blocks
    }

    export function initGenerator() {
        for (const plugin of blockPlugins) {
            for (const key in plugin.grenrators) {
                javascriptGenerator.forBlock[key] = plugin.grenrators[key]
            }
            for (const block of plugin.blocks) {
                Blockly.Blocks[block.key] = {
                    init: function (this: Blockly.Block) {
                        this.jsonInit(block);
                    }
                }
            }
        }
    }
}