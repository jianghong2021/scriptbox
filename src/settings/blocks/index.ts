import blocks from './blocks.json'
import * as Blockly from 'blockly/core';

export namespace CustomBlocks {
    export function init() {
        blocks.forEach((item: any) => {
            Blockly.Blocks[item.key] = {
                init: function (this: any) {
                    this.jsonInit(item);
                }
            }
        })
    }
}