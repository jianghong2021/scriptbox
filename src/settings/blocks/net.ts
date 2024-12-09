import { Tanslate } from "./translate";
import * as Blockly from 'blockly/core';
export namespace Network {
    const blocks = [
        {
            "key": "net_request",
            "message0": "%{net_request} \n %{net_method} %1 \n %{net_url} %2 \n %{net_data} %3",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "method",
                    "options": [
                        ["GET", "GET"],
                        ["POST", "POST"],
                        ["PUT", "PUT"],
                        ["DELETE", "DELETE"]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "url",
                    "check": "String"
                },
                {
                    "type": "input_value",
                    "name": "body",
                    "check": "String"
                },
            ],
            "output": "",
            "colour": 360
        },
    ]

    export function init(){
        Tanslate.tr(blocks).forEach((item: any) => {
            Blockly.Blocks[item.key] = {
                init: function (this: any) {
                    this.jsonInit(item);
                }
            }
        })
    }

    export function getTools() {
        const netBlocks = {
            kind: 'category',
            name: Blockly.Msg['network'],
            contents: [] as any[]
        }
        blocks.forEach((item: any) => {
            netBlocks.contents.push({
                kind: 'block',
                type: item.key
            })
        })

        return netBlocks
    }
}