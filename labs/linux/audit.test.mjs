import {test} from 'node:test';import assert from 'node:assert/strict';import {gzipSync} from 'node:zlib';import {scanNewc,parseApk,validateManifest} from './audit.mjs';
const entry=(name,data='')=>{const n=Buffer.from(name+'\0'),d=Buffer.from(data);const fields=[1,0o100644,0,0,1,0,d.length,0,0,0,0,n.length,0];const h=Buffer.from('070701'+fields.map(x=>x.toString(16).padStart(8,'0')).join(''));return Buffer.concat([h,n,Buffer.alloc((4-(h.length+n.length)%4)%4),d,Buffer.alloc((4-d.length%4)%4)]);};const archive=(...items)=>gzipSync(Buffer.concat([...items,entry('TRAILER!!!')]));
test('reads newc without extracting',()=>assert.equal(scanNewc(archive(entry('lib/apk/db/installed','abc'))).get('lib/apk/db/installed').data.toString(),'abc'));
test('rejects traversal',()=>assert.throws(()=>scanNewc(archive(entry('../bad')))));
test('rejects duplicate',()=>assert.throws(()=>scanNewc(archive(entry('a'),entry('a')))));
test('rejects missing trailer',()=>assert.throws(()=>scanNewc(gzipSync(entry('a')))));
test('parses apk metadata',()=>assert.deepEqual(parseApk('P:git\nV:2.54.1-r0\nA:x86\nL:GPL-2.0-only\no:git\nc:abc\nU:https://git-scm.com\n')[0],{name:'git',version:'2.54.1-r0',arch:'x86',license:'GPL-2.0-only',origin:'git',aportsCommit:'abc',upstream:'https://git-scm.com'}));
test('rejects invalid APK DB',()=>assert.throws(()=>parseApk('P:git')));
test('rejects unexpected manifest',()=>assert.throws(()=>validateManifest({schema:1,files:[]})));
