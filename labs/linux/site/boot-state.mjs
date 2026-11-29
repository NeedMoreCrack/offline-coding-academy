// Only inspect boot output until the Guest initialization readiness marker appears.
export function bootSignal(serial, user) {
  if (/rootfs image is not initramfs|\/initrd\.image: incomplete write|Kernel panic - not syncing|OCA_GUEST_FAILED|Error loading shared library/i.test(serial)) return 'failed';
  if (/(?:^|\n)OCA_GUEST_READY user=\r?\n/.test(serial)) return 'failed';
  return serial.split(/\r?\n/).slice(0,-1).some(line=>line===`OCA_GUEST_READY user=${user}`) ? 'ready' : 'pending';
}
export function supportedRam(ram) { return ram===256 || ram===512; }
