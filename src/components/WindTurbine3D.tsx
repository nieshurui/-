import { useRef, useState, useEffect, useMemo, Suspense } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { OrbitControls, Environment, Html, useCursor, Bounds, useBounds, Sky, Clouds, Cloud } from '@react-three/drei';
import { JacketFoundation } from './JacketFoundation';
import * as THREE from 'three';
import { Water } from 'three-stdlib';

function Ocean({ windSpeed = 10 }: { windSpeed?: number }) {
  const waterNormals = useLoader(THREE.TextureLoader, 'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/waternormals.jpg');
  waterNormals.wrapS = waterNormals.wrapT = THREE.RepeatWrapping;
  
  const geom = useMemo(() => new THREE.PlaneGeometry(10000, 10000), []);
  const config = useMemo(
    () => ({
      textureWidth: 512,
      textureHeight: 512,
      waterNormals,
      sunDirection: new THREE.Vector3(100, 50, 100).normalize(),
      sunColor: 0xffffff,
      waterColor: 0x003377,
      distortionScale: 3.7,
      fog: true,
    }),
    [waterNormals]
  );
  
  const water = useMemo(() => new Water(geom, config), [geom, config]);
  
  useFrame((state, delta) => {
    if (water) {
      // Base speed + wind speed factor
      const speedMultiplier = 0.2 + (windSpeed / 30) * 1.5;
      water.material.uniforms.time.value += delta * speedMultiplier;
      
      // Update distortion scale based on wind speed (more wind = more distortion/waves)
      // Base distortion 1.0, max distortion around 8.0
      if (water.material.uniforms.distortionScale) {
        water.material.uniforms.distortionScale.value = 1.0 + (windSpeed / 30) * 7.0;
      }
    }
  });
  
  return <primitive object={water} rotation-x={-Math.PI / 2} position={[0, -4.8, 0]} />;
}

const bgGeometries = {
  tower: new THREE.CylinderGeometry(0.4, 0.8, 13, 16),
  nacelle: new THREE.CapsuleGeometry(0.8, 2.0, 8, 16),
  spinner: new THREE.ConeGeometry(0.6, 1, 16),
  bladeMain: new THREE.CylinderGeometry(0.08, 0.3, 11, 8),
  bladeTip: new THREE.CylinderGeometry(0.04, 0.08, 0.5, 8)
};
const bgMaterial = new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.7, metalness: 0.1 });
const bgTipMaterial = new THREE.MeshStandardMaterial({ color: '#f87171', roughness: 0.7, metalness: 0.1 });

function BackgroundTurbine({ position, scale = 1, speed = 1, offset = 0, windSpeed = 10 }: any) {
  const rotorRef = useRef<THREE.Group>(null);
  useFrame((state, delta) => {
    if (rotorRef.current) {
      let rotationMultiplier = 0;
      if (windSpeed >= 3 && windSpeed <= 25) {
        rotationMultiplier = windSpeed < 10 
          ? 0.2 + ((windSpeed - 3) / 7) * 1.3 
          : 1.5;
      }
      rotorRef.current.rotation.z -= delta * rotationMultiplier * speed;
    }
  });
  return (
    <group position={position} scale={scale}>
      <JacketFoundation position={[0, -3, 0]} scale={0.8} />
      <mesh position={[0, 3.5, 0]} geometry={bgGeometries.tower} material={bgMaterial} />
      <mesh position={[0, 10, -0.5]} rotation={[Math.PI / 2, 0, 0]} geometry={bgGeometries.nacelle} material={bgMaterial} />
      <group ref={rotorRef} position={[0, 10, 0.5]} rotation={[0, 0, offset]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} geometry={bgGeometries.spinner} material={bgMaterial} />
        {[0, 1, 2].map((i) => (
          <group key={i} rotation={[0, 0, -(i * Math.PI * 2) / 3]}>
            <group position={[0, 3.5, 0]} scale={[1, 1, 0.15]}>
              <mesh position={[0, 2.25, 0]} geometry={bgGeometries.bladeMain} material={bgMaterial} />
              <mesh position={[0, 8.0, 0]} geometry={bgGeometries.bladeTip} material={bgTipMaterial} />
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}

function WindFarm({ windSpeed }: { windSpeed: number }) {
  const turbines = useMemo(() => {
    const pos = [];
    let seed = 42;
    const random = () => {
      const x = Math.sin(seed++) * 10000;
      return x - Math.floor(x);
    };
    let attempts = 0;
    while (pos.length < 33 && attempts < 200) {
      attempts++;
      const angle = (random() * 1.4 - 0.7) * Math.PI; 
      const radius = 60 + random() * 300; 
      const x = Math.sin(angle) * radius;
      const z = -Math.cos(angle) * radius - 30; 
      const scale = 0.7 + random() * 0.5;
      const speed = 0.8 + random() * 0.4;
      const offset = random() * Math.PI * 2;
      
      // Keep a clear area around the main turbine
      if (z > -40 && Math.abs(x) < 50) continue;
      
      pos.push({ x, z, scale, speed, offset });
    }
    return pos;
  }, []);

  return (
    <group position={[0, 0, 0]}>
      {turbines.map((t, i) => (
        <BackgroundTurbine key={i} position={[t.x, 0, t.z]} scale={t.scale} speed={t.speed} offset={t.offset} windSpeed={windSpeed} />
      ))}
    </group>
  );
}

interface WindTurbine3DProps {
  selectedPart: string | null;
  onSelectPart: (part: string | null) => void;
  selectedSubPart?: string | null;
  onSelectSubPart?: (subPart: string | null) => void;
  windSpeed?: number;
  isExploded?: boolean;
}

export default function WindTurbine3D({ selectedPart, onSelectPart, selectedSubPart, onSelectSubPart, windSpeed = 10, isExploded }: WindTurbine3DProps) {
  return (
    <div className="w-full h-full bg-sky-900">
      <Canvas camera={{ position: [15, 10, 20], fov: 45 }}>
        <fog attach="fog" args={['#0284c7', 50, 400]} />
        <ambientLight intensity={0.8} />
        <directionalLight position={[100, 50, 100]} intensity={2.5} castShadow />
        <Environment preset="city" />
        
        <Suspense fallback={null}>
          <Sky distance={450000} sunPosition={[100, 50, 100]} inclination={0} azimuth={0.25} turbidity={0.5} rayleigh={0.3} />
          <Clouds>
            <Cloud segments={20} bounds={[30, 10, 30]} volume={15} color="#ffffff" position={[40, 40, -60]} opacity={0.8} />
            <Cloud segments={20} bounds={[30, 10, 30]} volume={15} color="#ffffff" position={[-40, 50, -80]} opacity={0.8} />
          </Clouds>
          <Ocean windSpeed={windSpeed} />
          <WindFarm windSpeed={windSpeed} />
        </Suspense>
        
        <Bounds fit clip margin={selectedSubPart ? 2.5 : (isExploded ? 2.2 : 1.2)}>
          <TurbineModel 
            selectedPart={selectedPart} 
            onSelectPart={onSelectPart} 
            selectedSubPart={selectedSubPart}
            onSelectSubPart={onSelectSubPart}
            windSpeed={windSpeed}
            isExploded={isExploded}
          />
        </Bounds>

        <OrbitControls 
          makeDefault 
          minPolarAngle={0} 
          maxPolarAngle={Math.PI / 2 - 0.05} 
          enablePan={false}
          enableDamping
          dampingFactor={0.05}
          maxDistance={100}
        />
      </Canvas>
    </div>
  );
}

function TurbineModel({ selectedPart, onSelectPart, selectedSubPart, onSelectSubPart, windSpeed = 10, isExploded }: WindTurbine3DProps) {
  const rotorRef = useRef<THREE.Group>(null);
  const towerRef = useRef<THREE.Mesh>(null);
  const nacelleRef = useRef<THREE.Group>(null);
  const hubRef = useRef<THREE.Mesh>(null);
  const bladesRef = useRef<THREE.Group>(null);
  const subRefs = useRef<Record<string, THREE.Object3D | null>>({});
  const elevatorCarRef = useRef<THREE.Group>(null);
  const workerRef = useRef<THREE.Group>(null);
  
  // Exploded View Refs
  const nacelleCoverRef = useRef<THREE.Mesh>(null);
  const mainShaftRef = useRef<THREE.Group>(null);
  const gearboxRef = useRef<THREE.Group>(null);
  const generatorRef = useRef<THREE.Group>(null);
  const coolingSystemRef = useRef<THREE.Group>(null);
  const yawSystemRef = useRef<THREE.Group>(null);
  const mainBearingRef = useRef<THREE.Group>(null);
  const mechBrakeRef = useRef<THREE.Group>(null);
  const bedplateRef = useRef<THREE.Group>(null);
  const nacelleConverterRef = useRef<THREE.Group>(null);
  const hydraulicRef = useRef<THREE.Group>(null);
  const nacelleCabinetRef = useRef<THREE.Group>(null);
  const craneRef = useRef<THREE.Group>(null);
  
  const [hovered, setHovered] = useState<string | null>(null);
  useCursor(hovered !== null, 'pointer', 'auto');
  
  const bounds = useBounds();

  const isSelected = (part: string) => selectedPart === part;
  const isDimmed = (part: string) => selectedPart !== null && selectedPart !== part;
  const isSubSelected = (subPart: string) => selectedSubPart === subPart;

  const SubLabel = ({ name, position, defaultColorClass = 'text-slate-300', defaultBorderClass = 'border-slate-500/30' }: { name: string, position: [number, number, number], defaultColorClass?: string, defaultBorderClass?: string }) => {
    const selected = isSubSelected(name);
    return (
      <Html position={position} center>
        <div 
          className={`text-[10px] font-bold px-2 py-1 rounded shadow-lg whitespace-nowrap backdrop-blur-sm border transition-all cursor-pointer ${selected ? 'bg-blue-600/90 text-white border-blue-300 scale-125' : `bg-black/80 ${defaultColorClass} ${defaultBorderClass} hover:bg-white/10`}`}
          onClick={(e) => {
            e.stopPropagation();
            if (onSelectSubPart) {
              onSelectSubPart(selected ? null : name);
            }
          }}
        >
          {name}
        </div>
      </Html>
    );
  };

  // Handle camera zoom when selection changes
  useEffect(() => {
    if (selectedSubPart && subRefs.current[selectedSubPart]) {
      bounds.refresh(subRefs.current[selectedSubPart]).fit();
    } else if (selectedPart === 'tower' && towerRef.current) {
      bounds.refresh(towerRef.current).fit();
    } else if (selectedPart === 'nacelle' && nacelleRef.current) {
      bounds.refresh(nacelleRef.current).fit();
    } else if (selectedPart === 'rotor' && rotorRef.current) {
      bounds.refresh(rotorRef.current).fit();
    } else if (selectedPart === null) {
      // Reset view
      bounds.refresh().fit();
    }
  }, [selectedPart, selectedSubPart, isExploded, bounds]);

  useFrame((state, delta) => {
    if (rotorRef.current) {
      // Calculate rotation speed based on wind speed
      // Cut-in speed: 3m/s, Rated speed: 10m/s, Cut-out speed: 25m/s
      let rotationMultiplier = 0;
      if (windSpeed >= 3 && windSpeed <= 25) {
        // Map 3-10 m/s to 0.2-1.5 multiplier, cap at 1.5 for 10-25 m/s
        rotationMultiplier = windSpeed < 10 
          ? 0.2 + ((windSpeed - 3) / 7) * 1.3 
          : 1.5;
      }

      // Spin the rotor only if not inspecting it closely
      if (selectedPart !== 'rotor') {
        rotorRef.current.rotation.z -= delta * rotationMultiplier;
      }
    }

    // Elevator Animation
    if (elevatorCarRef.current) {
      const targetY = isSubSelected('升降机') ? 6.0 : -6.2;
      elevatorCarRef.current.position.y = THREE.MathUtils.lerp(
        elevatorCarRef.current.position.y,
        targetY,
        delta * 1.5
      );

      if (workerRef.current) {
        if (isSubSelected('升降机')) {
          workerRef.current.visible = true;
        } else if (elevatorCarRef.current.position.y < -6.1) {
          workerRef.current.visible = false;
        }
      }
    }

    // Exploded View Animation
    if (nacelleCoverRef.current) {
      nacelleCoverRef.current.position.y = THREE.MathUtils.lerp(nacelleCoverRef.current.position.y, isExploded ? 1.5 : 0, delta * 2);
      nacelleCoverRef.current.material.opacity = isExploded ? 0.3 : (isSelected('nacelle') ? 0.2 : 1);
      nacelleCoverRef.current.material.transparent = isExploded || isSelected('nacelle');
    }
    if (mainShaftRef.current) {
      mainShaftRef.current.position.z = THREE.MathUtils.lerp(mainShaftRef.current.position.z, isExploded ? 1.5 : 1.3, delta * 2);
    }
    if (gearboxRef.current) {
      gearboxRef.current.position.x = THREE.MathUtils.lerp(gearboxRef.current.position.x, isExploded ? 1.5 : 0, delta * 2);
    }
    if (generatorRef.current) {
      generatorRef.current.position.x = THREE.MathUtils.lerp(generatorRef.current.position.x, isExploded ? -1.5 : 0, delta * 2);
    }
    if (coolingSystemRef.current) {
      coolingSystemRef.current.position.y = THREE.MathUtils.lerp(coolingSystemRef.current.position.y, isExploded ? 1.5 : 0.8, delta * 2);
      coolingSystemRef.current.position.z = THREE.MathUtils.lerp(coolingSystemRef.current.position.z, isExploded ? -1.5 : -0.8, delta * 2);
    }
    if (yawSystemRef.current) {
      yawSystemRef.current.position.y = THREE.MathUtils.lerp(yawSystemRef.current.position.y, isExploded ? -1.5 : -0.5, delta * 2);
    }
    if (mainBearingRef.current) {
      mainBearingRef.current.position.z = THREE.MathUtils.lerp(mainBearingRef.current.position.z, isExploded ? 2.0 : 1.6, delta * 2);
    }
    if (mechBrakeRef.current) {
      mechBrakeRef.current.position.x = THREE.MathUtils.lerp(mechBrakeRef.current.position.x, isExploded ? 1.2 : 0, delta * 2);
      mechBrakeRef.current.position.y = THREE.MathUtils.lerp(mechBrakeRef.current.position.y, isExploded ? 0.8 : 0, delta * 2);
    }
    if (bedplateRef.current) {
      bedplateRef.current.position.y = THREE.MathUtils.lerp(bedplateRef.current.position.y, isExploded ? -1.0 : -0.6, delta * 2);
    }
    if (nacelleConverterRef.current) {
      nacelleConverterRef.current.position.x = THREE.MathUtils.lerp(nacelleConverterRef.current.position.x, isExploded ? 1.2 : 0.3, delta * 2);
      nacelleConverterRef.current.position.z = THREE.MathUtils.lerp(nacelleConverterRef.current.position.z, isExploded ? -2.0 : -1.2, delta * 2);
    }
    if (hydraulicRef.current) {
      hydraulicRef.current.position.x = THREE.MathUtils.lerp(hydraulicRef.current.position.x, isExploded ? -1.2 : -0.3, delta * 2);
      hydraulicRef.current.position.z = THREE.MathUtils.lerp(hydraulicRef.current.position.z, isExploded ? 1.0 : 0.5, delta * 2);
    }
    if (nacelleCabinetRef.current) {
      nacelleCabinetRef.current.position.x = THREE.MathUtils.lerp(nacelleCabinetRef.current.position.x, isExploded ? -1.2 : -0.3, delta * 2);
      nacelleCabinetRef.current.position.z = THREE.MathUtils.lerp(nacelleCabinetRef.current.position.z, isExploded ? -1.5 : -0.7, delta * 2);
    }
    if (craneRef.current) {
      craneRef.current.position.y = THREE.MathUtils.lerp(craneRef.current.position.y, isExploded ? 2.0 : 0.6, delta * 2);
    }

    // Smooth scaling
    const scaleTarget = (part: string) => isSelected(part) ? 1.05 : 1;
    
    if (towerRef.current) {
      towerRef.current.scale.lerp(new THREE.Vector3(1, 1, 1).multiplyScalar(scaleTarget('tower')), 0.1);
    }
    if (nacelleRef.current) {
      nacelleRef.current.scale.lerp(new THREE.Vector3(1, 1, 1).multiplyScalar(scaleTarget('nacelle')), 0.1);
    }
    if (hubRef.current) {
      hubRef.current.scale.lerp(new THREE.Vector3(1, 1, 1).multiplyScalar(scaleTarget('rotor')), 0.1);
    }
    if (bladesRef.current) {
      bladesRef.current.scale.lerp(new THREE.Vector3(1, 1, 1).multiplyScalar(scaleTarget('rotor')), 0.1);
    }
  });

  const getMaterialProps = (part: string) => ({
    color: isSelected(part) ? '#3b82f6' : hovered === part ? '#60a5fa' : '#f1f5f9',
    transparent: true,
    opacity: isDimmed(part) ? 0.2 : 1,
    roughness: 0.7,
    metalness: 0.1,
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Jacket Foundation */}
      <JacketFoundation position={[0, -3, 0]} scale={0.8} />

      {/* Tower (塔筒) */}
      <mesh
        ref={towerRef}
        position={[0, 3.5, 0]}
        onClick={(e) => { e.stopPropagation(); onSelectPart('tower'); }}
        onPointerOver={(e) => { e.stopPropagation(); setHovered('tower'); }}
        onPointerOut={() => setHovered(null)}
      >
        {/* Main Tower Body */}
        <cylinderGeometry args={[0.4, 0.8, 13, 32]} />
        <meshStandardMaterial 
          {...getMaterialProps('tower')} 
          opacity={isSelected('tower') ? 0.2 : getMaterialProps('tower').opacity} 
          wireframe={isSelected('tower')}
          emissive={isSelected('tower') ? '#0ea5e9' : '#000000'}
          emissiveIntensity={isSelected('tower') ? 0.2 : 0}
        />

        {/* Tower Base Flange */}
        <mesh position={[0, -6.4, 0]}>
          <cylinderGeometry args={[0.9, 0.9, 0.2, 32]} />
          <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.7} />
        </mesh>

        {/* Tower Internals */}
        {isSelected('tower') && (
          <group>
            {/* Platforms */}
            {[-3, 0, 3].map((y, i) => (
              <mesh key={`platform-${i}`} position={[0, y, 0]}>
                <cylinderGeometry args={[0.38 - (y * 0.02), 0.38 - (y * 0.02), 0.05, 32]} />
                <meshStandardMaterial color="#334155" metalness={0.8} wireframe />
              </mesh>
            ))}

            {/* Converter (变流器) */}
            <group 
              ref={(el) => { if (el) subRefs.current['变流器'] = el; }}
              position={[0, -4, 0]}
              onClick={(e) => { e.stopPropagation(); if(onSelectSubPart) onSelectSubPart('变流器'); }}
            >
              <mesh position={[0, 0, 0]}>
                <boxGeometry args={[0.4, 1.2, 0.4]} />
                <meshStandardMaterial color={isSubSelected('变流器') ? '#60a5fa' : '#3b82f6'} metalness={0.8} roughness={0.2} emissive={isSubSelected('变流器') ? '#1e3a8a' : '#000000'} />
              </mesh>
              {/* Converter Details */}
              <mesh position={[0, 0.4, 0.21]}>
                <boxGeometry args={[0.3, 0.2, 0.05]} />
                <meshStandardMaterial color="#1e3a8a" />
              </mesh>
              <mesh position={[0, -0.2, 0.21]}>
                <boxGeometry args={[0.3, 0.6, 0.05]} />
                <meshStandardMaterial color="#1e40af" />
              </mesh>
              <SubLabel name="变流器" position={[0.4, 0, 0]} defaultColorClass="text-blue-300" defaultBorderClass="border-blue-500/30" />
            </group>

            {/* Control Cabinet (控制柜) */}
            <group 
              ref={(el) => { if (el) subRefs.current['控制柜'] = el; }}
              position={[0, -2.5, 0]}
              onClick={(e) => { e.stopPropagation(); if(onSelectSubPart) onSelectSubPart('控制柜'); }}
            >
              <mesh position={[0, 0, 0]}>
                <boxGeometry args={[0.3, 0.8, 0.3]} />
                <meshStandardMaterial color={isSubSelected('控制柜') ? '#94a3b8' : '#64748b'} metalness={0.5} roughness={0.4} emissive={isSubSelected('控制柜') ? '#334155' : '#000000'} />
              </mesh>
              {/* Cabinet Details */}
              <mesh position={[0, 0, 0.16]}>
                <boxGeometry args={[0.25, 0.7, 0.02]} />
                <meshStandardMaterial color="#475569" />
              </mesh>
              <mesh position={[0.08, 0.2, 0.18]}>
                <boxGeometry args={[0.05, 0.05, 0.02]} />
                <meshStandardMaterial color="#ef4444" />
              </mesh>
              <SubLabel name="控制柜" position={[0.3, 0, 0]} defaultColorClass="text-slate-300" defaultBorderClass="border-slate-500/30" />
            </group>

            {/* Elevator System */}
            <group ref={(el) => { if (el) subRefs.current['升降机'] = el; }}>
              {/* Elevator Rail & Ladder */}
              <group position={[0.2, 0, 0.05]}>
                <mesh position={[0, 0, 0]}>
                  <boxGeometry args={[0.08, 12.8, 0.05]} />
                  <meshStandardMaterial color="#94a3b8" metalness={0.7} />
                </mesh>
                {/* Ladder Rungs */}
                {Array.from({ length: 28 }).map((_, i) => (
                  <mesh key={`rung-${i}`} position={[-0.1, -6.2 + i * 0.45, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.01, 0.01, 0.15]} />
                    <meshStandardMaterial color="#cbd5e1" />
                  </mesh>
                ))}
              </group>

              {/* Elevator Car */}
              <group 
                ref={elevatorCarRef}
                position={[0.2, -6.2, 0.2]}
                onClick={(e) => { e.stopPropagation(); if(onSelectSubPart) onSelectSubPart('升降机'); }}
              >
                <mesh position={[0, 0, 0]}>
                  <boxGeometry args={[0.25, 0.5, 0.25]} />
                  <meshStandardMaterial color={isSubSelected('升降机') ? '#fbbf24' : '#f59e0b'} metalness={0.4} roughness={0.6} emissive={isSubSelected('升降机') ? '#b45309' : '#000000'} />
                </mesh>
                {/* Elevator Window */}
                <mesh position={[0, 0.1, 0.13]}>
                  <boxGeometry args={[0.15, 0.2, 0.02]} />
                  <meshStandardMaterial color="#bae6fd" transparent opacity={0.6} />
                </mesh>
                
                {/* Worker */}
                <group ref={workerRef} position={[0, -0.15, 0]} visible={false}>
                  {/* Worker Body */}
                  <mesh position={[0, 0.1, 0]}>
                    <cylinderGeometry args={[0.06, 0.06, 0.2]} />
                    <meshStandardMaterial color="#f97316" />
                  </mesh>
                  {/* Worker Head */}
                  <mesh position={[0, 0.25, 0]}>
                    <sphereGeometry args={[0.04]} />
                    <meshStandardMaterial color="#fcd34d" />
                  </mesh>
                </group>

                <SubLabel name="升降机" position={[0.2, 0, 0]} defaultColorClass="text-amber-300" defaultBorderClass="border-amber-500/30" />
              </group>
            </group>
            
            {/* Power Cables */}
            <mesh position={[-0.2, 0, -0.2]}>
              <cylinderGeometry args={[0.05, 0.05, 9.5, 8]} />
              <meshStandardMaterial color="#1e293b" roughness={0.9} />
            </mesh>
          </group>
        )}
      </mesh>

      {/* Nacelle (机舱) */}
      <group position={[0, 10, 0]}>
        <group
          ref={nacelleRef}
          position={[0, 0, -0.5]}
          onClick={(e) => { e.stopPropagation(); onSelectPart('nacelle'); }}
          onPointerOver={(e) => { e.stopPropagation(); setHovered('nacelle'); }}
          onPointerOut={() => setHovered(null)}
        >
          {/* Nacelle Cover (机舱罩) */}
          <mesh 
            ref={(el) => { 
              if (el) {
                subRefs.current['机舱罩'] = el;
                nacelleCoverRef.current = el;
              }
            }}
            position={[0, 0, -0.2]} 
            rotation={[Math.PI / 2, 0, 0]}
            onClick={(e) => { 
              if (isSelected('nacelle')) {
                e.stopPropagation(); 
                if(onSelectSubPart) onSelectSubPart('机舱罩'); 
              }
            }}
          >
            <capsuleGeometry args={[0.8, 2.0, 16, 32]} />
            <meshStandardMaterial 
              {...getMaterialProps('nacelle')} 
              opacity={isSelected('nacelle') ? 0.2 : getMaterialProps('nacelle').opacity} 
              wireframe={isSelected('nacelle')}
              emissive={isSelected('nacelle') ? '#0ea5e9' : (isSubSelected('机舱罩') ? '#1e3a8a' : '#000000')}
              emissiveIntensity={isSelected('nacelle') ? 0.2 : 1}
            />
            {isSelected('nacelle') && (
              <SubLabel name="机舱罩" position={[0, 1.2, 0]} defaultColorClass="text-blue-200" defaultBorderClass="border-blue-500/30" />
            )}
          </mesh>
          
          {/* Internal Nacelle Components */}
          {(isSelected('nacelle') || isExploded) && (
            <group>
              {/* Bedplate (底架) */}
              <group 
                ref={(el) => { 
                  if (el) {
                    subRefs.current['底架'] = el;
                    bedplateRef.current = el;
                  }
                }}
                position={[0, -0.6, 0.15]}
                onClick={(e) => { e.stopPropagation(); if(onSelectSubPart) onSelectSubPart('底架'); }}
              >
                <mesh position={[0, 0, 0]}>
                  <boxGeometry args={[1.2, 0.2, 3.5]} />
                  <meshStandardMaterial color={isSubSelected('底架') ? '#475569' : '#334155'} metalness={0.8} emissive={isSubSelected('底架') ? '#1e293b' : '#000000'} />
                </mesh>
                {/* Bedplate Ribs */}
                {[-1, 0, 1].map((z, i) => (
                  <mesh key={`rib-${i}`} position={[0, 0.1, z]}>
                    <boxGeometry args={[1.1, 0.05, 0.2]} />
                    <meshStandardMaterial color="#475569" metalness={0.7} />
                  </mesh>
                ))}
                <SubLabel name="底架" position={[0, -0.2, 1.5]} defaultColorClass="text-slate-300" defaultBorderClass="border-slate-500/30" />
              </group>

              {/* Yaw System (偏航系统) */}
              <group 
                ref={(el) => { 
                  if (el) {
                    subRefs.current['偏航系统'] = el;
                    yawSystemRef.current = el;
                  }
                }}
                position={[0, -0.5, 0.5]}
                onClick={(e) => { e.stopPropagation(); if(onSelectSubPart) onSelectSubPart('偏航系统'); }}
              >
                <mesh position={[0, 0, 0]}>
                  <cylinderGeometry args={[0.5, 0.5, 0.2, 32]} />
                  <meshStandardMaterial color={isSubSelected('偏航系统') ? '#cbd5e1' : '#94a3b8'} metalness={0.9} emissive={isSubSelected('偏航系统') ? '#475569' : '#000000'} />
                </mesh>
                {/* Yaw Motors */}
                {[0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((angle, i) => (
                  <mesh key={`yaw-motor-${i}`} position={[Math.cos(angle) * 0.4, 0.15, Math.sin(angle) * 0.4]}>
                    <cylinderGeometry args={[0.08, 0.08, 0.2, 16]} />
                    <meshStandardMaterial color="#f59e0b" metalness={0.6} />
                  </mesh>
                ))}
                <SubLabel name="偏航系统" position={[0.6, 0, 0]} defaultColorClass="text-slate-300" defaultBorderClass="border-slate-500/30" />
              </group>

              {/* Main Shaft (主轴) */}
              <mesh 
                ref={(el) => { if (el) subRefs.current['主轴'] = el; }}
                position={[0, 0, 1.3]} 
                rotation={[Math.PI / 2, 0, 0]}
                onClick={(e) => { e.stopPropagation(); if(onSelectSubPart) onSelectSubPart('主轴'); }}
              >
                <cylinderGeometry args={[0.15, 0.15, 0.8, 16]} />
                <meshStandardMaterial color={isSubSelected('主轴') ? '#f8fafc' : '#cbd5e1'} metalness={1} roughness={0.1} emissive={isSubSelected('主轴') ? '#64748b' : '#000000'} />
                <SubLabel name="主轴" position={[0, 0.3, 0]} defaultColorClass="text-slate-200" defaultBorderClass="border-slate-500/30" />
              </mesh>

              {/* Main Bearing (主轴承) */}
              <group 
                ref={(el) => { 
                  if (el) {
                    subRefs.current['主轴承'] = el;
                    mainBearingRef.current = el;
                  }
                }}
                position={[0, 0, 1.6]}
                onClick={(e) => { e.stopPropagation(); if(onSelectSubPart) onSelectSubPart('主轴承'); }}
              >
                <mesh position={[0, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                  <torusGeometry args={[0.2, 0.05, 16, 32]} />
                  <meshStandardMaterial color={isSubSelected('主轴承') ? '#ffffff' : '#f8fafc'} metalness={0.9} emissive={isSubSelected('主轴承') ? '#94a3b8' : '#000000'} />
                </mesh>
                <mesh position={[0, -0.25, 0]}>
                  <boxGeometry args={[0.5, 0.5, 0.2]} />
                  <meshStandardMaterial color="#64748b" metalness={0.7} />
                </mesh>
                <SubLabel name="主轴承" position={[0, 0.3, 0]} defaultColorClass="text-slate-100" defaultBorderClass="border-slate-500/30" />
              </group>

              {/* Gearbox (齿轮箱) */}
              <group 
                ref={(el) => { 
                  if (el) {
                    subRefs.current['齿轮箱'] = el;
                    gearboxRef.current = el;
                  }
                }}
                position={[0, 0, 0.5]}
                onClick={(e) => { e.stopPropagation(); if(onSelectSubPart) onSelectSubPart('齿轮箱'); }}
              >
                <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.4, 0.4, 0.8, 16]} />
                  <meshStandardMaterial color={isSubSelected('齿轮箱') ? '#fbbf24' : '#f59e0b'} metalness={0.9} roughness={0.3} emissive={isSubSelected('齿轮箱') ? '#b45309' : '#000000'} />
                </mesh>
                {/* Gearbox Details */}
                <mesh position={[0, 0.2, 0]}>
                  <boxGeometry args={[0.3, 0.5, 0.6]} />
                  <meshStandardMaterial color="#d97706" metalness={0.8} />
                </mesh>
                <mesh position={[0, -0.3, 0]}>
                  <boxGeometry args={[0.6, 0.4, 0.6]} />
                  <meshStandardMaterial color="#b45309" metalness={0.8} />
                </mesh>
                <SubLabel name="齿轮箱" position={[0, 0.5, 0]} defaultColorClass="text-amber-400" defaultBorderClass="border-amber-500/30" />
              </group>

              {/* Mechanical Brake (机械刹车) */}
              <group 
                ref={(el) => { 
                  if (el) {
                    subRefs.current['机械刹车'] = el;
                    mechBrakeRef.current = el;
                  }
                }}
                position={[0, 0, 0]}
                onClick={(e) => { e.stopPropagation(); if(onSelectSubPart) onSelectSubPart('机械刹车'); }}
              >
                <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.3, 0.3, 0.1, 32]} />
                  <meshStandardMaterial color={isSubSelected('机械刹车') ? '#e2e8f0' : '#cbd5e1'} metalness={0.8} emissive={isSubSelected('机械刹车') ? '#64748b' : '#000000'} />
                </mesh>
                <mesh position={[0, 0.25, 0]}>
                  <boxGeometry args={[0.2, 0.15, 0.15]} />
                  <meshStandardMaterial color="#ef4444" metalness={0.5} />
                </mesh>
                <SubLabel name="机械刹车" position={[0, 0.4, 0]} defaultColorClass="text-red-400" defaultBorderClass="border-red-500/30" />
              </group>

              {/* Generator (发电机) */}
              <group 
                ref={(el) => { 
                  if (el) {
                    subRefs.current['发电机'] = el;
                    generatorRef.current = el;
                  }
                }}
                position={[0, 0, -0.8]}
                onClick={(e) => { e.stopPropagation(); if(onSelectSubPart) onSelectSubPart('发电机'); }}
              >
                <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.5, 0.5, 1, 32]} />
                  <meshStandardMaterial color={isSubSelected('发电机') ? '#34d399' : '#10b981'} metalness={0.6} roughness={0.4} emissive={isSubSelected('发电机') ? '#047857' : '#000000'} />
                </mesh>
                {/* Generator Cooling Fins */}
                {Array.from({ length: 12 }).map((_, i) => (
                  <mesh key={`fin-${i}`} position={[0, 0, 0]} rotation={[0, 0, (i * Math.PI) / 6]}>
                    <boxGeometry args={[1.05, 0.02, 0.9]} />
                    <meshStandardMaterial color="#059669" metalness={0.5} />
                  </mesh>
                ))}
                <SubLabel name="发电机" position={[0, 0.6, 0]} defaultColorClass="text-emerald-400" defaultBorderClass="border-emerald-500/30" />
              </group>

              {/* Converter (变流器 - Nacelle) */}
              <group 
                ref={(el) => { 
                  if (el) {
                    subRefs.current['变流器'] = el;
                    nacelleConverterRef.current = el;
                  }
                }}
                position={[0.3, -0.3, -1.2]}
                onClick={(e) => { e.stopPropagation(); if(onSelectSubPart) onSelectSubPart('变流器'); }}
              >
                <mesh position={[0, 0, 0]}>
                  <boxGeometry args={[0.3, 0.4, 0.6]} />
                  <meshStandardMaterial color={isSubSelected('变流器') ? '#60a5fa' : '#3b82f6'} metalness={0.7} emissive={isSubSelected('变流器') ? '#1e3a8a' : '#000000'} />
                </mesh>
                <mesh position={[-0.16, 0, 0]}>
                  <boxGeometry args={[0.02, 0.3, 0.5]} />
                  <meshStandardMaterial color="#1e3a8a" />
                </mesh>
                <SubLabel name="变流器" position={[0.3, 0, 0]} defaultColorClass="text-blue-400" defaultBorderClass="border-blue-500/30" />
              </group>

              {/* Hydraulic System (液压装置) */}
              <group 
                ref={(el) => { 
                  if (el) {
                    subRefs.current['液压装置'] = el;
                    hydraulicRef.current = el;
                  }
                }}
                position={[-0.3, -0.3, 0.5]}
                onClick={(e) => { e.stopPropagation(); if(onSelectSubPart) onSelectSubPart('液压装置'); }}
              >
                <mesh position={[0, 0, 0]}>
                  <boxGeometry args={[0.2, 0.3, 0.4]} />
                  <meshStandardMaterial color={isSubSelected('液压装置') ? '#a78bfa' : '#8b5cf6'} metalness={0.5} emissive={isSubSelected('液压装置') ? '#5b21b6' : '#000000'} />
                </mesh>
                {/* Hydraulic Pipes */}
                <mesh position={[0.1, 0.1, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.02, 0.02, 0.3]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.8} />
                </mesh>
                <SubLabel name="液压装置" position={[-0.2, 0, 0]} defaultColorClass="text-purple-400" defaultBorderClass="border-purple-500/30" />
              </group>

              {/* Control Cabinet (控制柜 - Nacelle) */}
              <group 
                ref={(el) => { 
                  if (el) {
                    subRefs.current['控制柜'] = el;
                    nacelleCabinetRef.current = el;
                  }
                }}
                position={[-0.3, -0.3, -0.7]}
                onClick={(e) => { e.stopPropagation(); if(onSelectSubPart) onSelectSubPart('控制柜'); }}
              >
                <mesh position={[0, 0, 0]}>
                  <boxGeometry args={[0.2, 0.5, 0.3]} />
                  <meshStandardMaterial color={isSubSelected('控制柜') ? '#94a3b8' : '#64748b'} metalness={0.5} emissive={isSubSelected('控制柜') ? '#334155' : '#000000'} />
                </mesh>
                <mesh position={[0.11, 0, 0]}>
                  <boxGeometry args={[0.02, 0.4, 0.2]} />
                  <meshStandardMaterial color="#475569" />
                </mesh>
                <SubLabel name="控制柜" position={[-0.2, 0, 0]} defaultColorClass="text-slate-300" defaultBorderClass="border-slate-500/30" />
              </group>

              {/* Nacelle Crane (机舱内维修用起重机) */}
              <group 
                ref={(el) => { 
                  if (el) {
                    subRefs.current['起重机'] = el;
                    craneRef.current = el;
                  }
                }}
                position={[0, 0.6, -0.5]}
                onClick={(e) => { e.stopPropagation(); if(onSelectSubPart) onSelectSubPart('起重机'); }}
              >
                <mesh position={[0, 0, 0]}>
                  <boxGeometry args={[0.1, 0.1, 1.5]} />
                  <meshStandardMaterial color={isSubSelected('起重机') ? '#fde047' : '#eab308'} metalness={0.6} emissive={isSubSelected('起重机') ? '#854d0e' : '#000000'} />
                </mesh>
                <mesh position={[0, -0.2, 0.5]}>
                  <boxGeometry args={[0.15, 0.3, 0.15]} />
                  <meshStandardMaterial color="#ca8a04" metalness={0.6} />
                </mesh>
                {/* Crane Hook */}
                <mesh position={[0, -0.4, 0.5]}>
                  <cylinderGeometry args={[0.02, 0.02, 0.2]} />
                  <meshStandardMaterial color="#1e293b" />
                </mesh>
                <SubLabel name="起重机" position={[0, 0.2, 0]} defaultColorClass="text-yellow-400" defaultBorderClass="border-yellow-500/30" />
              </group>
            </group>
          )}
        </group>

        {/* Rotor (叶轮) */}
        <group 
          ref={rotorRef} 
          position={[0, 0, 1.0]}
          onClick={(e) => { e.stopPropagation(); onSelectPart('rotor'); }}
          onPointerOver={(e) => { e.stopPropagation(); setHovered('rotor'); }}
          onPointerOut={() => setHovered(null)}
        >
          {/* Spinner (导流罩) */}
          <mesh 
            ref={(el) => { 
              hubRef.current = el as THREE.Mesh; 
              if (el) subRefs.current['导流罩'] = el; 
            }} 
            position={[0, 0, 0.2]} 
            rotation={[Math.PI / 2, 0, 0]}
            onClick={(e) => { 
              if (isSelected('rotor')) {
                e.stopPropagation(); 
                if(onSelectSubPart) onSelectSubPart('导流罩'); 
              }
            }}
          >
            <coneGeometry args={[0.6, 1, 32]} />
            <meshStandardMaterial 
              {...getMaterialProps('rotor')} 
              opacity={isSelected('rotor') ? 0.2 : getMaterialProps('rotor').opacity} 
              wireframe={isSelected('rotor')}
              emissive={isSelected('rotor') ? '#0ea5e9' : (isSubSelected('导流罩') ? '#1e3a8a' : '#000000')}
              emissiveIntensity={isSelected('rotor') ? 0.2 : 1}
            />
            {isSelected('rotor') && (
              <SubLabel name="导流罩" position={[0, 0.6, 0]} defaultColorClass="text-blue-200" defaultBorderClass="border-blue-500/30" />
            )}
            
            {/* Rotor Internals */}
            {isSelected('rotor') && (
              <group rotation={[-Math.PI / 2, 0, 0]}>
                {/* Hub (轮毂) */}
                <group 
                  ref={(el) => { if (el) subRefs.current['轮毂'] = el; }}
                  position={[0, 0, 0]}
                  onClick={(e) => { e.stopPropagation(); if(onSelectSubPart) onSelectSubPart('轮毂'); }}
                >
                  <mesh position={[0, 0, 0]}>
                    <sphereGeometry args={[0.4, 32, 32]} />
                    <meshStandardMaterial color={isSubSelected('轮毂') ? '#cbd5e1' : '#94a3b8'} metalness={0.8} emissive={isSubSelected('轮毂') ? '#475569' : '#000000'} />
                  </mesh>
                  {/* Hub Flanges */}
                  {[0, 1, 2].map((i) => (
                    <mesh key={`flange-${i}`} position={[0, 0, 0]} rotation={[0, 0, -(i * Math.PI * 2) / 3]}>
                      <cylinderGeometry args={[0.2, 0.2, 0.9, 32]} />
                      <meshStandardMaterial color="#64748b" metalness={0.7} />
                    </mesh>
                  ))}
                  <SubLabel name="轮毂" position={[0, 0.6, 0]} defaultColorClass="text-slate-200" defaultBorderClass="border-slate-500/30" />
                </group>
                
                {/* Pitch Systems (变桨系统) */}
                {[0, 1, 2].map((i) => (
                  <group 
                    key={`pitch-${i}`}
                    ref={(el) => { if (el && i === 0) subRefs.current['变桨系统'] = el; }}
                    rotation={[0, 0, -(i * Math.PI * 2) / 3]}
                    onClick={(e) => { e.stopPropagation(); if(onSelectSubPart) onSelectSubPart('变桨系统'); }}
                  >
                    <mesh position={[0, 0.5, 0]}>
                      <cylinderGeometry args={[0.15, 0.15, 0.3, 16]} />
                      <meshStandardMaterial color={isSubSelected('变桨系统') ? '#fb923c' : '#f97316'} metalness={0.7} emissive={isSubSelected('变桨系统') ? '#9a3412' : '#000000'} />
                    </mesh>
                    {/* Pitch Motors */}
                    <mesh position={[0.1, 0.5, 0.1]}>
                      <boxGeometry args={[0.1, 0.15, 0.1]} />
                      <meshStandardMaterial color="#ea580c" />
                    </mesh>
                    {i === 0 && (
                      <SubLabel name="变桨系统" position={[0.3, 0.5, 0]} defaultColorClass="text-orange-400" defaultBorderClass="border-orange-500/30" />
                    )}
                  </group>
                ))}
              </group>
            )}
          </mesh>

          {/* Blades (叶片) */}
          <group ref={bladesRef}>
            {[0, 1, 2].map((i) => (
              <group
                key={`blade-${i}`}
                rotation={[0, 0, -(i * Math.PI * 2) / 3]}
              >
                {/* Blade Geometry */}
                <group 
                  ref={(el) => { if (el && i === 0) subRefs.current['叶片'] = el; }}
                  position={[0, 3.5, 0]}
                  scale={[1, 1, 0.15]}
                  onClick={(e) => { 
                    if (isSelected('rotor')) {
                      e.stopPropagation(); 
                      if(onSelectSubPart) onSelectSubPart('叶片'); 
                    }
                  }}
                >
                  {/* Main Blade */}
                  <mesh position={[0, 2.25, 0]}>
                    <cylinderGeometry args={[0.08, 0.3, 11, 16]} />
                    <meshStandardMaterial {...getMaterialProps('rotor')} opacity={isSelected('rotor') ? 0.5 : getMaterialProps('rotor').opacity} emissive={isSubSelected('叶片') ? '#1e3a8a' : '#000000'} />
                  </mesh>
                  {/* Red Tip */}
                  <mesh position={[0, 8.0, 0]}>
                    <cylinderGeometry args={[0.04, 0.08, 0.5, 16]} />
                    <meshStandardMaterial color="#f87171" roughness={0.7} metalness={0.1} transparent={true} opacity={isSelected('rotor') ? 0.5 : getMaterialProps('rotor').opacity} emissive={isSubSelected('叶片') ? '#7f1d1d' : '#000000'} />
                  </mesh>
                  {isSelected('rotor') && i === 0 && (
                    <SubLabel name="叶片" position={[0, 4, 0]} defaultColorClass="text-blue-200" defaultBorderClass="border-blue-500/30" />
                  )}
                </group>
                
                {/* Aerodynamic Brake (气动刹车) */}
                {isSelected('rotor') && (
                  <group 
                    ref={(el) => { if (el && i === 0) subRefs.current['气动刹车'] = el; }}
                    position={[0, 10.5, 0]}
                    onClick={(e) => { e.stopPropagation(); if(onSelectSubPart) onSelectSubPart('气动刹车'); }}
                  >
                    <mesh position={[0, 0, 0]}>
                      <boxGeometry args={[0.2, 0.5, 0.05]} />
                      <meshStandardMaterial color={isSubSelected('气动刹车') ? '#f87171' : '#ef4444'} emissive={isSubSelected('气动刹车') ? '#7f1d1d' : '#000000'} />
                    </mesh>
                    {/* Brake Mechanism Details */}
                    <mesh position={[0, 0, 0.03]}>
                      <boxGeometry args={[0.1, 0.3, 0.02]} />
                      <meshStandardMaterial color="#b91c1c" />
                    </mesh>
                    {i === 0 && (
                      <SubLabel name="气动刹车" position={[0.3, 0, 0]} defaultColorClass="text-red-400" defaultBorderClass="border-red-500/30" />
                    )}
                  </group>
                )}
              </group>
            ))}
          </group>
        </group>
      </group>
    </group>
  );
}
