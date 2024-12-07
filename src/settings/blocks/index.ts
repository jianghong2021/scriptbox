import blocks from './blocks.json'
import * as Blockly from 'blockly/core';
import {javascriptGenerator} from 'blockly/javascript';
export namespace CustomBlocks {
    export function init() {
        blocks.forEach((item: any) => {
            Blockly.Blocks[item.key] = {
                init: function (this: any) {
                    this.jsonInit(item);
                }
            }
        })

        initGenerator()
    }

    function initGenerator() {
        javascriptGenerator.forBlock['element_style'] = function (block: any) {
            return block.getFieldValue('VALUE');
        }
        javascriptGenerator.forBlock['element_attribute'] = function (block: any) {
            return block.getFieldValue('VALUE');
        }
    }
}