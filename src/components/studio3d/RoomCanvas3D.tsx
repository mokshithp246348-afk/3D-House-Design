import React, { useEffect, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, TransformControls } from '@react-three/drei';
import * as THREE from 'three';
import { useStudioStore } from '../../store/useStudioStore';
import { SceneItem } from '../../types';

const FEET_TO_METERS = 0.3048;

const CameraController: React.FC = () => {
  const { camera } = useThree();
  const cameraPreset = useStudioStore((s) => s.cameraPreset);

  useEffect(() => {
    if (cameraPreset === 'isometric') {
      camera.position.set(4.8, 3.8, 4.8);
    } else if (cameraPreset === 'top') {
      camera.position.set(0, 7.2, 0.01);
    } else if (cameraPreset === 'eye') {
      camera.position.set(0, 1.55, 3.6);
    }
    camera.lookAt(0, 0.5, 0);
  }, [cameraPreset, camera]);

  return null;
};

const FurnitureMesh: React.FC<{ item: SceneItem; readOnly?: boolean }> = ({ item, readOnly }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const selectedItemId = useStudioStore((s) => s.selectedItemId);
  const transformMode = useStudioStore((s) => s.transformMode);
  const selectItem = useStudioStore((s) => s.selectItem);
  const updateSceneItem = useStudioStore((s) => s.updateSceneItem);

  const isSelected = !readOnly && selectedItemId === item.id;
  const [w, h, d] = item.dimensions;

  return (
    <>
      <mesh
        ref={meshRef}
        position={[item.position[0], item.position[1] + h / 2, item.position[2]]}
        rotation={item.rotation}
        scale={item.scale}
        castShadow
        receiveShadow
        onClick={(e) => {
          if (readOnly) return;
          e.stopPropagation();
          selectItem(item.id);
        }}
      >
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial
          color={item.color}
          roughness={item.category === 'Lighting' ? 0.2 : 0.65}
          metalness={item.category === 'Lighting' ? 0.6 : 0.1}
          emissive={isSelected ? '#4f46e5' : '#000000'}
          emissiveIntensity={isSelected ? 0.25 : 0}
        />
      </mesh>

      {isSelected && meshRef.current && (
        <TransformControls
          object={meshRef.current}
          mode={transformMode}
          rotationSnap={Math.PI / 12}
          onObjectChange={() => {
            if (!meshRef.current) return;
            const pos = meshRef.current.position;
            const rot = meshRef.current.rotation;
            const scl = meshRef.current.scale;
            const clampedScale: [number, number, number] = [
              Math.min(1.5, Math.max(0.6, scl.x)),
              Math.min(1.5, Math.max(0.6, scl.y)),
              Math.min(1.5, Math.max(0.6, scl.z)),
            ];
            updateSceneItem(item.id, {
              position: [pos.x, Math.max(0, pos.y - h / 2), pos.z],
              rotation: [0, rot.y, 0],
              scale: clampedScale,
            });
          }}
        />
      )}
    </>
  );
};

export const RoomCanvas3D: React.FC<{ readOnly?: boolean }> = ({ readOnly = false }) => {
  const { project, sceneItems, lightingMode, sunAzimuth, wallColor, floorColor, selectItem } =
    useStudioStore();

  const roomW = project.roomDimensions.widthFt * FEET_TO_METERS;
  const roomL = project.roomDimensions.lengthFt * FEET_TO_METERS;
  const roomH = project.roomDimensions.heightFt * FEET_TO_METERS;

  const sunRad = (sunAzimuth * Math.PI) / 180;
  const sunPos: [number, number, number] = [Math.cos(sunRad) * 6, 5, Math.sin(sunRad) * 6];

  return (
    <div className="w-full h-full relative bg-slate-950 rounded-xl overflow-hidden border border-slate-800">
      <Canvas
        shadows
        dpr={[1, 2]}
        gl={{ preserveDrawingBuffer: true, antialias: true }}
        camera={{ position: [4.8, 3.8, 4.8], fov: 45 }}
        onPointerMissed={() => !readOnly && selectItem(null)}
      >
        <color attach="background" args={[lightingMode === 'day' ? '#0f172a' : '#020617']} />
        <CameraController />

        <ambientLight intensity={lightingMode === 'day' ? 0.55 : 0.2} />
        {lightingMode === 'day' ? (
          <directionalLight position={sunPos} intensity={1.3} castShadow />
        ) : (
          <pointLight position={[0, roomH - 0.3, 0]} intensity={1.4} color="#fbbf24" castShadow />
        )}

        {/* Floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[roomW, roomL]} />
          <meshStandardMaterial color={floorColor} roughness={0.7} />
        </mesh>

        {/* Cutaway Back & Left Walls (FrontSide so exterior orbit never obstructs) */}
        <mesh position={[0, roomH / 2, -roomL / 2]} receiveShadow>
          <planeGeometry args={[roomW, roomH]} />
          <meshStandardMaterial color={wallColor} side={THREE.FrontSide} />
        </mesh>
        <mesh position={[-roomW / 2, roomH / 2, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
          <planeGeometry args={[roomL, roomH]} />
          <meshStandardMaterial color={wallColor} side={THREE.FrontSide} />
        </mesh>

        {sceneItems.map((item) => (
          <FurnitureMesh key={item.id} item={item} readOnly={readOnly} />
        ))}

        <OrbitControls makeDefault maxPolarAngle={Math.PI / 2 - 0.05} />
      </Canvas>
    </div>
  );
};
