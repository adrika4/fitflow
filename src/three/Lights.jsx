/**
 * One lighting rig, reused by every solid 3D object in the product, so all
 * the geometry looks like it lives in the same room.
 *
 * Deliberately no environment map: drei's Environment presets fetch HDR
 * files from a CDN, and nothing here is allowed to depend on the network.
 *
 * The two coloured fills are what stop dark-scene geometry from going grey.
 * A violet key from above-left and a cyan bounce from below-right means the
 * shadowed side of every object still carries a hue, which is the whole
 * reason the objects read as *lit* rather than as flat shapes.
 */
export default function Lights({ intensity = 1 }) {
  return (
    <>
      <ambientLight intensity={0.35 * intensity} />
      <directionalLight position={[4, 6, 5]} intensity={0.9 * intensity} />
      <directionalLight
        position={[-5, 4, 2]}
        intensity={0.7 * intensity}
        color="#A78BFA"
      />
      <directionalLight
        position={[3, -4, -3]}
        intensity={0.55 * intensity}
        color="#22D3EE"
      />
      <pointLight
        position={[0, 2, 4]}
        intensity={0.5 * intensity}
        color="#6EE7B7"
      />
    </>
  )
}
