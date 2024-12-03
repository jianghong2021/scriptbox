import 'blockly/blocks';
import * as zh from 'blockly/msg/zh-hans';
import { CustomBlocks } from '../blocks';
import toolbox from '../blocks/toolbox.json'
import * as Blockly from 'blockly/core';
import { onMount } from "solid-js";

export default function(){
    let box: any
    onMount(()=>{
        CustomBlocks.init()
        Blockly.setLocale(zh as any);
        Blockly.inject(box, { toolbox: toolbox });
    })
    return <div class='w-full h-full'>
        <div ref={box} class='w-full h-full'></div>
    </div>
}