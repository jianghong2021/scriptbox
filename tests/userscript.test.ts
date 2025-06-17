import {describe, expect, test} from '@jest/globals';
import { UserScriptWorker } from '../src/us/worker';
import { ChromeWorker } from "../src/utils/chrome-worker"

describe('userscript', () => {

    test('generateCode',async ()=>{
        const worker = UserScriptWorker.init(new ChromeWorker)
        const script:ProjectItem = {
            id: '',
            name: '',
            type: 'content',
            programmingType:'blockly',
            requires: [],
            matches: [],
            code: 'console.log(1)',
            source: '',
            installTime: 0,
            author: '',
            version: '',
            enabled: false,
            useDog: false,
            templates: {}
        }
        const code = await worker.getCode(script)
        expect(code).toBe('console.log(1)')
    })
})