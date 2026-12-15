"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";

function CustomTaskBuddy() {
  const rootRef = useRef(null);
  const headRef = useRef(null);
  const leftArmRef = useRef(null);
  const rightArmRef = useRef(null);
  const leftLegRef = useRef(null);
  const rightLegRef = useRef(null);

  const [phase, setPhase] = useState("Walk");

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("Drink"), 2500);
    const t2 = setTimeout(() => setPhase("Idle"), 5500);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();

    if (rootRef.current) {
      if (phase === "Walk") {
        rootRef.current.position.x = Math.min(0, rootRef.current.position.x + delta * 0.75);
        rootRef.current.position.y = -0.35 + Math.abs(Math.sin(t * 7)) * 0.08;
        rootRef.current.rotation.y = 0.2;
      } else {
        rootRef.current.position.x = 0;
        rootRef.current.position.y = -0.35 + Math.sin(t * 2.2) * 0.05;
        rootRef.current.rotation.y = Math.sin(t * 0.8) * 0.15;
      }
    }

    // Legs animation
    if (leftLegRef.current && rightLegRef.current) {
      if (phase === "Walk") {
        leftLegRef.current.rotation.x = Math.sin(t * 7) * 0.5;
        rightLegRef.current.rotation.x = -Math.sin(t * 7) * 0.5;
      } else {
        leftLegRef.current.rotation.x = 0;
        rightLegRef.current.rotation.x = 0;
      }
    }

    // Left Arm (waves in Idle, swings in Walk)
    if (leftArmRef.current) {
      if (phase === "Walk") {
        leftArmRef.current.rotation.x = -Math.sin(t * 7) * 0.5;
        leftArmRef.current.rotation.z = 0.15;
      } else if (phase === "Idle") {
        leftArmRef.current.rotation.x = 0;
        leftArmRef.current.rotation.z = 0.8 + Math.sin(t * 5) * 0.35;
      } else {
        leftArmRef.current.rotation.x = 0;
        leftArmRef.current.rotation.z = 0.15;
      }
    }

    // Right Arm (holds water glass, raises to mouth during Drink)
    if (rightArmRef.current) {
      if (phase === "Drink") {
        rightArmRef.current.rotation.x = -1.15 + Math.sin(t * 4) * 0.1;
        rightArmRef.current.rotation.z = -0.35;
      } else if (phase === "Walk") {
        rightArmRef.current.rotation.x = Math.sin(t * 7) * 0.35;
        rightArmRef.current.rotation.z = -0.15;
      } else {
        rightArmRef.current.rotation.x = -0.25;
        rightArmRef.current.rotation.z = -0.15;
      }
    }

    // Head tilts back slightly when drinking
    if (headRef.current) {
      headRef.current.rotation.x = phase === "Drink" ? -0.18 : Math.sin(t * 1.5) * 0.05;
    }
  });

  return (
    <group ref={rootRef} position={[-1.8, -0.35, 0]} scale={0.95}>
      {/* Torso */}
      <mesh position={[0, 0.25, 0]}>
        <capsuleGeometry args={[0.35, 0.4, 12, 24]} />
        <meshStandardMaterial color="#0284c7" roughness={0.25} metalness={0.15} />
      </mesh>

      {/* Belly Badge */}
      <mesh position={[0, 0.25, 0.33]}>
        <circleGeometry args={[0.16, 24]} />
        <meshStandardMaterial color="#e0f2fe" />
      </mesh>

      {/* Head Group */}
      <group ref={headRef} position={[0, 0.92, 0]}>
        <mesh>
          <sphereGeometry args={[0.38, 32, 32]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.2} metalness={0.1} />
        </mesh>

        {/* Antenna */}
        <mesh position={[0, 0.42, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.18, 12]} />
          <meshStandardMaterial color="#0284c7" />
        </mesh>
        <mesh position={[0, 0.53, 0]}>
          <sphereGeometry args={[0.06, 16, 16]} />
          <meshStandardMaterial color="#fde047" emissive="#facc15" emissiveIntensity={0.6} />
        </mesh>

        {/* Eyes */}
        <mesh position={[-0.13, 0.05, 0.33]}>
          <sphereGeometry args={[0.055, 16, 16]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <mesh position={[-0.11, 0.07, 0.37]}>
          <sphereGeometry args={[0.018, 12, 12]} />
          <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.8} />
        </mesh>

        <mesh position={[0.13, 0.05, 0.33]}>
          <sphereGeometry args={[0.055, 16, 16]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <mesh position={[0.15, 0.07, 0.37]}>
          <sphereGeometry args={[0.018, 12, 12]} />
          <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.8} />
        </mesh>

        {/* Cute Smile */}
        <mesh position={[0, -0.08, 0.35]} rotation={[0, 0, Math.PI]}>
          <torusGeometry args={[0.07, 0.015, 12, 24, Math.PI]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
      </group>

      {/* Left Arm */}
      <group ref={leftArmRef} position={[-0.44, 0.45, 0]}>
        <mesh position={[0, -0.18, 0]}>
          <capsuleGeometry args={[0.08, 0.28, 8, 16]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.3} />
        </mesh>
      </group>

      {/* Right Arm + Water Glass */}
      <group ref={rightArmRef} position={[0.44, 0.45, 0]}>
        <mesh position={[0, -0.18, 0]}>
          <capsuleGeometry args={[0.08, 0.28, 8, 16]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.3} />
        </mesh>

        {/* Water Glass in Right Hand */}
        <group position={[0.04, -0.36, 0.14]} rotation={[0.2, 0, 0]}>
          {/* Glass */}
          <mesh>
            <cylinderGeometry args={[0.075, 0.055, 0.18, 20]} />
            <meshStandardMaterial color="#e0f2fe" transparent opacity={0.45} roughness={0.05} />
          </mesh>
          {/* Water inside */}
          <mesh position={[0, -0.02, 0]}>
            <cylinderGeometry args={[0.065, 0.048, 0.12, 20]} />
            <meshStandardMaterial color="#0ea5e9" transparent opacity={0.85} roughness={0.1} />
          </mesh>
        </group>
      </group>

      {/* Left Leg */}
      <group ref={leftLegRef} position={[-0.16, -0.15, 0]}>
        <mesh position={[0, -0.18, 0]}>
          <capsuleGeometry args={[0.09, 0.24, 8, 16]} />
          <meshStandardMaterial color="#0369a1" roughness={0.3} />
        </mesh>
      </group>

      {/* Right Leg */}
      <group ref={rightLegRef} position={[0.16, -0.15, 0]}>
        <mesh position={[0, -0.18, 0]}>
          <capsuleGeometry args={[0.09, 0.24, 8, 16]} />
          <meshStandardMaterial color="#0369a1" roughness={0.3} />
        </mesh>
      </group>
    </group>
  );
}

export default function TaskBuddy3D() {
  return (
    <div className="h-44 w-full">
      <Canvas
        camera={{ position: [0, 0.25, 3.2], fov: 45 }}
        gl={{ alpha: true, antialias: true }}
        style={{ background: "transparent" }}
      >
        <ambientLight intensity={0.9} />
        <directionalLight position={[3, 5, 4]} intensity={1.3} />
        <pointLight position={[-3, -2, 3]} intensity={0.5} color="#7dd3fc" />
        <CustomTaskBuddy />
      </Canvas>
    </div>
  );
}
