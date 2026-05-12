import { Canvas } from "@react-three/fiber";
import { OrbitControls, Sphere } from "@react-three/drei";

export default function Hero3D() {

  return (
    <div style={{ height: "500px" }}>

      <Canvas>

        <ambientLight intensity={2} />

        <directionalLight position={[2,2,2]} />

        <Sphere args={[1, 100, 100]} scale={2}>
          <meshStandardMaterial color="green" wireframe />
        </Sphere>

        <OrbitControls autoRotate />

      </Canvas>

    </div>
  );
}
