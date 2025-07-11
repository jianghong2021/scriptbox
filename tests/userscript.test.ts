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
            description: '',
            programmingType: 'blockly',
            requires: [],
            resources:[],
            matches: [],
            code: 'console.log(1)',
            source: '',
            installTime: 0,
            author: '',
            version: '',
            enabled: false,
            useDog: false,
            templates: {},
            exclude: [],
            include: []
        }
        const code = await worker.getCode(script)
        expect(code).toBe('console.log(1)')
    })
})