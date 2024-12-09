import { javascriptGenerator } from "blockly/javascript";
import { Tanslate } from "./translate";
import * as Blockly from 'blockly/core';

export namespace Colors {
    const blocks = [
        {
            "key": "colour_picker",
            "message0": "%1",
            "args0": [
                {
                    "type": "field_colour",
                    "name": "COLOUR",
                    "colour": "#ff0000"
                }
            ],
            "output": "Colour",
            "helpUrl": "%{BKY_COLOUR_PICKER_HELPURL}",
            "style": "colour_blocks",
            "tooltip": "%{BKY_COLOUR_PICKER_TOOLTIP}",
            "extensions": [
                "parent_tooltip_when_inline"
            ]
        },
        {
            "key": "colour_random",
            "message0": "%{BKY_COLOUR_RANDOM_TITLE}",
            "output": "Colour",
            "style": "colour_blocks",
            "tooltip": "%{BKY_COLOUR_RANDOM_TOOLTIP}"
        }
    ]
    
    export function init(){
        initGenerator()
        Tanslate.tr(blocks).forEach((item: any) => {
            Blockly.Blocks[item.key] = {
                init: function (this: any) {
                    this.jsonInit(item);
                }
            }
        })
        
    }

    export function getTools() {
        const colorsBlocks = {
            kind: 'category',
            name: Blockly.Msg['colors'],
            contents: [] as any[]
        }
        blocks.forEach((item: any) => {
            colorsBlocks.contents.push({
                kind: 'block',
                type: item.key
            })
        })
    
        return colorsBlocks
    }
    
    function initGenerator(){
        javascriptGenerator.forBlock['colour_picker'] = function (block: Blockly.Block) {
            return block.getFieldValue('COLOUR');
        }
        javascriptGenerator.forBlock['colour_random'] = function () {
            const num = Math.floor(Math.random() * 0x1000000);
            return '#' + ('00000' + num.toString(16)).substr(-6);
        }
    }
}