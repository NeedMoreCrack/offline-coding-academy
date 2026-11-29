export function selectX86Manifest(index) {
  const allowed = new Set(['application/vnd.oci.image.manifest.v1+json', 'application/vnd.docker.distribution.manifest.v2+json']);
  const matches = (index.manifests ?? []).filter(m =>
    m.platform?.os === 'linux' && m.platform?.architecture === '386' &&
    allowed.has(m.mediaType) && m.annotations?.['vnd.docker.reference.type'] !== 'attestation-manifest' &&
    /^sha256:[a-f0-9]{64}$/.test(m.digest ?? ''));
  if (matches.length !== 1) throw new Error(`Expected exactly one linux/386 image manifest; found ${matches.length}`);
  return matches[0].digest;
}
