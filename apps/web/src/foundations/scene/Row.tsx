import type { Material } from 'three';
import { Text } from '@react-three/drei';
import type { Variant } from '../type';
import { LAYOUT } from './layout';
import { materials } from './shared';

const GAP = 0.36; // one stitch along the row
const ROW_H = 0.28; // height of one worked row underneath

// a stitch growing up link by link from its base, leaning by `tilt`
function Column({ built, x, z = 0, tilt = 0, lift = 0, material = materials.yarn }: { built: number; x: number; z?: number; tilt?: number; lift?: number; material?: Material }) {
  const { stitch, linkGap } = LAYOUT;
  return (
    <group position={[x, stitch.y + 0.3 + lift, z]} rotation-z={tilt}>
      {Array.from({ length: built }, (_, i) => (
        <mesh key={i} position={[0, i * linkGap, 0]} rotation-y={i % 2 ? Math.PI / 2 : 0} scale-y={1.3} material={material}>
          <torusGeometry args={[0.12, 0.055, 10, 24]} />
        </mesh>
      ))}
    </group>
  );
}

// rows already worked under the current one, so the new stitches are seen in context
function Fabric({ xs }: { xs: number[] }) {
  const y = LAYOUT.stitch.y;
  return (
    <group>
      {[1, 2, 3].flatMap((k) =>
        xs.map((x, i) => (
          <mesh key={`${k}-${i}`} position={[x, y - 0.05 - k * ROW_H, 0]} scale-y={1.5} material={materials.row}>
            <torusGeometry args={[0.11, 0.05, 8, 20]} />
          </mesh>
        )),
      )}
    </group>
  );
}

// the top of the stitch you work into. For BLO/FLO it's one loop lying flat, tipped toward you:
// the near half is the front loop, the far half the back loop; the one to use is highlighted
const LIE = -Math.PI / 2 + 0.6;

function StitchTop({ x, variant, built }: { x: number; variant?: Variant; built: number }) {
  const { stitch, stitchRot } = LAYOUT;
  if (variant !== 'blo' && variant !== 'flo') {
    return (
      <mesh position={[x, stitch.y, 0]} quaternion={stitchRot} material={materials.row}>
        <torusGeometry args={[0.2, 0.06, 10, 24]} />
      </mesh>
    );
  }
  const back = variant === 'blo';
  return (
    <group>
      <group position={[x, stitch.y, 0]} rotation-x={LIE} scale={[1.5, 1, 1]}>
        {/* back half (far from you) */}
        <mesh material={back ? materials.yarn : materials.row}>
          <torusGeometry args={[0.18, back ? 0.07 : 0.05, 10, 24, Math.PI]} />
        </mesh>
        {/* front half (near you) */}
        <mesh rotation-z={Math.PI} material={back ? materials.row : materials.yarn}>
          <torusGeometry args={[0.18, back ? 0.05 : 0.07, 10, 24, Math.PI]} />
        </mesh>
      </group>
      <Text position={[x + 0.45, stitch.y + 0.16, 0]} fontSize={0.12} color={back ? '#c2410c' : '#78716c'} anchorX="left">
        {back ? 'back loop: work here' : 'back loop'}
      </Text>
      <Text position={[x + 0.45, stitch.y - 0.16, 0]} fontSize={0.12} color={back ? '#78716c' : '#c2410c'} anchorX="left">
        {back ? 'front loop' : 'front loop: work here'}
      </Text>
      {built > 0 && (
        <Text position={[x, stitch.y - 0.05 - 3 * ROW_H - 0.3, 0]} fontSize={0.12} color="#78716c" anchorX="center">
          {back ? 'the front loop stays behind as a ridge' : 'the back loop stays free for later'}
        </Text>
      )}
    </group>
  );
}

interface Props {
  built: number;
  built2?: number;
  legsUp?: number;
  variant?: Variant;
}

export default function Row({ built, built2 = 0, legsUp = 0, variant }: Props) {
  const T = LAYOUT.stitch.x;
  const y = LAYOUT.stitch.y;
  // skip and decrease need one more stitch before the target, so the row moves left
  const shift = variant === 'dec' || variant === 'skip' ? -GAP : 0;
  const rowXs = Array.from({ length: 6 }, (_, i) => i * 0.32 + shift);
  const allXs = [...rowXs, ...(shift ? [T - GAP] : []), T];

  return (
    <group>
      {/* Rows worked before, and the sc already made in this row (only for the new lessons) */}
      {variant && <Fabric xs={allXs} />}
      {variant && rowXs.slice(3).map((x) => <Column key={x} built={1} x={x} material={materials.row} />)}

      {/* The row */}
      {rowXs.map((x, i) => (
        <mesh key={i} position={[x, y - 0.05, 0]} rotation-x={i % 2 ? Math.PI / 2 : 0} scale-x={1.35} material={materials.row}>
          <torusGeometry args={[0.16, 0.06, 10, 24]} />
        </mesh>
      ))}

      {/* Skip: the stitch you jump over stays empty */}
      {variant === 'skip' && (
        <group>
          <mesh position={[T - GAP, y, 0]} quaternion={LAYOUT.stitchRot} material={materials.skipped}>
            <torusGeometry args={[0.2, 0.06, 10, 24]} />
          </mesh>
          <Text position={[T - GAP, y + 0.45, 0]} fontSize={0.12} color="#78716c" anchorX="center">
            skip
          </Text>
        </group>
      )}

      {/* Decrease: the first of the two stitches */}
      {variant === 'dec' && (
        <group>
          <mesh position={[T - GAP, y, 0]} quaternion={LAYOUT.stitchRot} material={materials.row}>
            <torusGeometry args={[0.2, 0.06, 10, 24]} />
          </mesh>
          {legsUp >= 1 && !built && <Column built={1} x={T - GAP} />}
          <Text position={[T - GAP / 2, y - 0.05 - 3 * ROW_H - 0.3, 0]} fontSize={0.12} color="#78716c" anchorX="center">
            2 stitches become 1
          </Text>
        </group>
      )}

      <StitchTop x={T} variant={variant} built={built} />

      {/* The new stitch(es) */}
      {variant === 'inc' ? (
        <>
          <Column built={built} x={T - 0.04} tilt={0.3} />
          <Column built={built2} x={T + 0.04} tilt={-0.3} />
          {built > 0 && (
            <Text position={[T, y - 0.05 - 3 * ROW_H - 0.3, 0]} fontSize={0.12} color="#78716c" anchorX="center">
              2 stitches in the same stitch
            </Text>
          )}
        </>
      ) : variant === 'dec' ? (
        built > 0 && (
          <>
            <Column built={1} x={T - GAP} tilt={-0.55} />
            <Column built={1} x={T} tilt={0.55} />
            <Column built={built} x={T - GAP / 2} lift={0.24} />
          </>
        )
      ) : (
        <Column built={built} x={T} z={variant === 'blo' ? -0.08 : variant === 'flo' ? 0.08 : 0} />
      )}
    </group>
  );
}