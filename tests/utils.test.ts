import {describe, expect, test} from '@jest/globals';
import { StrUtils } from '../src/utils/str';
import { ComUtils } from '../src/utils/Com';
import { HttpClient } from '../src/utils/http';

describe('utils module', () => {
  test('parseGM_Metadata', () => {
    const meta = `
    // ==UserScript==
    // @name test
    // @version 1.0
    // @include           *://*.youku.com/v_*
    // @include           *://*.iqiyi.com/v_*
    // @include           *://*.iqiyi.com/w_*
    // @include           *://*.iqiyi.com/a_*
    // @author            jh
    // ==/UserScript==
    `
    const data = StrUtils.parseGM_Metadata(meta)
    expect(data).toEqual({
      name: 'test',
      version: '1.0',
      include: '*://*.youku.com/v_*,*://*.iqiyi.com/v_*,*://*.iqiyi.com/w_*,*://*.iqiyi.com/a_*',
      author: 'jh'
    });
  })

  test('getNameFromUrl',()=>{
    expect(StrUtils.getNameFromUrl('https://www.baidu.com/a.jpg')).toBe('a.jpg');
    expect(StrUtils.getNameFromUrl('https://www.baidu.com/img/b.png')).toBe('b.png');
  })

  test('formatDate',()=>{
    expect(ComUtils.formatDate(1737129600000,true,false)).toBe('2025-01-17 16:00:00');
  })

  test('httpGet',async ()=>{
    const res = await HttpClient.httpRequest<Response>('GET','https://www.baidu.com',undefined,undefined,true).catch(() => undefined)
    expect(res).not.toBeUndefined()
  })
})