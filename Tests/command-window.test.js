import {test} from 'node:test';
import assert from 'node:assert/strict';
import {commandWindow} from '../Extension/command-window.js';
test('command uses event window without fallback',async()=>assert.equal(await commandWindow({windowId:42}, {getLastFocused(){assert.fail()}}),42));
test('missing tab resolves focused normal window only',async()=>assert.equal(await commandWindow(undefined,{getLastFocused:async opts=>{assert.deepEqual(opts,{windowTypes:['normal']});return {id:8,focused:true,type:'normal'}}}),8));
for(const [name,win] of [['unfocused',{id:8,focused:false,type:'normal'}],['popup',{id:8,focused:true,type:'popup'}],['invalid',{id:-1,focused:true,type:'normal'}],['absent',undefined]]) test('rejects '+name,async()=>assert.rejects(commandWindow(undefined,{getLastFocused:async()=>win}),/janela normal/));
