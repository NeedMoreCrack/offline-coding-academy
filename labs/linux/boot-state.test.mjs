import test from 'node:test';
import assert from 'node:assert/strict';
import {bootSignal,supportedRam} from './site/boot-state.mjs';
test('allow only verified RAM configurations',()=>{assert.equal(supportedRam(128),false);assert.equal(supportedRam(256),true);assert.equal(supportedRam(512),true);});
test('ready requires a complete matching line',()=>{assert.equal(bootSignal('OCA_GUEST_READY user=student','student'),'pending');assert.equal(bootSignal('log\r\nOCA_GUEST_READY user=student\r\n','student'),'ready');assert.equal(bootSignal('OCA_GUEST_READY user=root\n','student'),'pending');assert.equal(bootSignal('OCA_GUEST_READY user=root\n','root'),'ready');});
test('initramfs failure takes precedence over ready',()=>{assert.equal(bootSignal('rootfs image is not initramfs (write error)\nOCA_GUEST_READY user=student\n','student'),'failed');assert.equal(bootSignal('/initrd.image: incomplete write (-28 != 28844254)','student'),'failed');});
test('broken identity and libraries fail, ordinary warnings do not',()=>{for(const s of ['OCA_GUEST_READY user=\r\n','Error loading shared library libutmps.so.0.1','Kernel panic - not syncing','OCA_GUEST_FAILED: stty'])assert.equal(bootSignal(s,'student'),'failed');assert.equal(bootSignal('ACPI BIOS Error\nSMP disabled\n','student'),'pending');});
