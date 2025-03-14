import { javascriptGenerator } from "blockly/javascript";
import * as Blockly from 'blockly/core';

export namespace DogEditor {
    const blockPlugins: BlocklyPlugin[] = []
    export function init() {
        window.dogEditor = {
            usePlugin
        }
    }

    export function usePlugin(plugin: BlocklyPlugin) {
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
        const netBlocks = {
            kind: 'category',
            name: plugin.name,
            "colour": plugin.colour,
            contents: [] as any[]
        }
        plugin.blocks.forEach((item: any) => {
            netBlocks.contents.push({
                kind: 'block',
                type: item.key
            })
        })

        return netBlocks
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