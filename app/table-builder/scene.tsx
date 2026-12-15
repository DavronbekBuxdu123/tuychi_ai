"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { cloths, tablePoint, type Design, type Food } from "../../lib/catering-core";

const foodColors: Record<string, string> = { BOWL: "#c88430", PLATE: "#94442b", FRUIT: "#a82b36", DRINK: "#bc8a45", DESSERT: "#d5879b" };

export function TableScene({ design, items, top, reset }: { design: Design; items: Food[]; top: boolean; reset: number }) {
  const round = design.shape === "ROUND";
  return <Canvas key={`${top}-${reset}`} camera={{ position: top ? [0.01, 7, 0] : [4.5, 3.9, 5], fov: 43 }} dpr={[1, 1.4]} fallback={<p>3D ko‘rinish mavjud emas. 2D rejimini tanlang.</p>} frameloop="demand">
    <color attach="background" args={["#eee2cd"]} />
    <ambientLight intensity={1.15} />
    <directionalLight position={[5, 7, 2]} intensity={2.4} />
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[60, 60]} /><meshStandardMaterial color="#e8dcc7" /></mesh>
    <mesh position={[0, 0.89, 0]}>{round ? <cylinderGeometry args={[1.51, 1.45, 0.22, 48]} /> : <boxGeometry args={[4.4, 0.22, 2.15]} />}<meshStandardMaterial color={cloths[design.cloth]} /></mesh>
    <mesh position={[0, 0.39, 0]}><cylinderGeometry args={[0.25, 0.43, 0.75, 20]} /><meshStandardMaterial color="#765329" /></mesh>
    {Array.from({ length: design.seats }, (_, index) => {
      const [x, z] = tablePoint(index, design.seats, design.shape, round ? 1.86 : 1.78);
      const [px, pz] = tablePoint(index, design.seats, design.shape, round ? 1.23 : 1.17);
      return <group key={index}>
        <group position={[x, 0, z]} rotation={[0, Math.atan2(x, z), 0]}>
          <mesh position={[0, 0.36, 0]}><boxGeometry args={[0.38, 0.12, 0.37]} /><meshStandardMaterial color="#aa7847" /></mesh>
          <mesh position={[0, 0.58, 0.16]}><boxGeometry args={[0.38, 0.42, 0.08]} /><meshStandardMaterial color="#825430" /></mesh>
          <mesh position={[0, 0.17, 0]}><boxGeometry args={[0.22, 0.32, 0.25]} /><meshStandardMaterial color="#765329" /></mesh>
        </group>
        <mesh position={[px, 1.015, pz]}><cylinderGeometry args={[0.14, 0.13, 0.025, 16]} /><meshStandardMaterial color="#fffaf0" /></mesh>
        <mesh position={[px * 0.89, 1.05, pz * 0.89]}><cylinderGeometry args={[0.043, 0.038, 0.09, 10]} /><meshStandardMaterial color="#bcd7db" /></mesh>
        <mesh position={[px + 0.16, 1.008, pz + 0.1]}><boxGeometry args={[0.02, 0.013, 0.15]} /><meshStandardMaterial color="#a88342" /></mesh>
      </group>;
    })}
    {design.centerpiece && <group><mesh position={[0, 1.13, 0]}><cylinderGeometry args={[0.1, 0.125, 0.26, 12]} /><meshStandardMaterial color="#a47739" /></mesh><mesh position={[0, 1.32, 0]}><sphereGeometry args={[0.21, 12, 10]} /><meshStandardMaterial color="#e5bbb1" /></mesh></group>}
    {items.map((item, index) => {
      const radius = index < 10 ? 0.77 : index < 19 ? 0.52 : 0.29;
      const [x, z] = tablePoint(index, Math.min(items.length, 10), design.shape, radius, design.rotation + index * 0.04);
      const color = foodColors[item.visual] ?? "#c88430";
      return <group key={item.id} position={[x, 0, z]}>
        <mesh position={[0, 1.026, 0]}><cylinderGeometry args={[0.148, 0.13, 0.05, 12]} /><meshStandardMaterial color="#fff8ed" /></mesh>
        <mesh position={[0, item.visual === "DRINK" ? 1.15 : 1.08, 0]}>
          {item.visual === "DRINK" ? <cylinderGeometry args={[0.073, 0.095, 0.24, 12]} /> : <sphereGeometry args={[0.088, 12, 9]} />}
          <meshStandardMaterial color={color} />
        </mesh>
      </group>;
    })}
    <OrbitControls target={[0, 0.65, 0]} minDistance={3} maxDistance={11} maxPolarAngle={Math.PI / 2.07} />
  </Canvas>;
}
