// src/components/Avatar.jsx
import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF, OrbitControls } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';

/**
 * AvatarModel Component
 * Handles the 3D avatar with morph target (blendshape) animations for lip-sync
 * NOW SYNCED WITH REAL AUDIO PLAYBACK TIME!
 * 
 * @param {Array} visemes - Array of ALL visemes with timestamps
 * @param {HTMLAudioElement} audioElement - The playing audio element
 * @param {string} modelUrl - URL to the .glb avatar model
 */
function AvatarModel({ visemes, audioElement, modelUrl }) {
  const { scene } = useGLTF(modelUrl);
  const avatarRef = useRef();
  const headMeshRef = useRef();
  const currentInfluencesRef = useRef({}); // Store current blendshape values for smoothing
  const lastVisemeRef = useRef(null); // Track last viseme to detect changes

  // Find the head mesh with morph targets on component mount
  useEffect(() => {
    console.log('🔍 Searching for head mesh with morph targets...');
    
    scene.traverse((child) => {
      // Ready Player Me models typically use these mesh names
      if (
        child.isMesh &&
        child.morphTargetDictionary &&
        (child.name === 'Wolf3D_Head' ||
          child.name === 'Wolf3D_Avatar' ||
          child.name.includes('Head') ||
          child.name.includes('head'))
      ) {
        headMeshRef.current = child;
        console.log('✅ Selected head mesh:', child.name);
        console.log('📋 Available morph targets:', Object.keys(child.morphTargetDictionary));
      }
    });

    if (!headMeshRef.current) {
      // Fallback: Use ANY mesh with morph targets
      scene.traverse((child) => {
        if (child.isMesh && child.morphTargetDictionary && !headMeshRef.current) {
          headMeshRef.current = child;
          console.log('✅ Using fallback mesh:', child.name);
        }
      });
    }
  }, [scene]);

  // Update morph targets every frame based on AUDIO PLAYBACK TIME
  useFrame((state, delta) => {
    if (!headMeshRef.current) return;

    const mesh = headMeshRef.current;

    // Get current audio time in milliseconds
    const currentAudioTime = audioElement && !audioElement.paused 
      ? audioElement.currentTime * 1000 
      : -1;

    // RESET all influences to 0 first
    Object.keys(currentInfluencesRef.current).forEach(key => {
      currentInfluencesRef.current[key] = 0;
    });

    // Find matching viseme based on audio time
    if (currentAudioTime >= 0 && visemes && visemes.length > 0) {
      let matchingViseme = null;
      
      // Find the viseme that matches current audio time
      for (let i = visemes.length - 1; i >= 0; i--) {
        if (currentAudioTime >= visemes[i].audioOffset) {
          matchingViseme = visemes[i];
          break;
        }
      }

      if (matchingViseme) {
        // Log when viseme changes
        if (lastVisemeRef.current !== matchingViseme.blendshapeName) {
          console.log(`🔄 Viseme changed: ${matchingViseme.blendshapeName} at ${currentAudioTime.toFixed(0)}ms`);
          lastVisemeRef.current = matchingViseme.blendshapeName;
        }
        
        // Set ONLY the current viseme to maximum
        currentInfluencesRef.current[matchingViseme.blendshapeName] = 1.0;
      }
    }

    // Apply blendshapes DIRECTLY with minimal smoothing
    Object.keys(mesh.morphTargetDictionary).forEach((blendshapeName) => {
      const blendshapeIndex = mesh.morphTargetDictionary[blendshapeName];
      const targetValue = currentInfluencesRef.current[blendshapeName] || 0;
      const currentValue = mesh.morphTargetInfluences[blendshapeIndex] || 0;
      
      // FAST transition (0.5 = very responsive)
      const lerpFactor = 0.5;
      mesh.morphTargetInfluences[blendshapeIndex] = 
        currentValue + (targetValue - currentValue) * lerpFactor;
    });
  });

  return <primitive ref={avatarRef} object={scene} position={[0, -0.8, 0]} />;
}

/**
 * Avatar Component (Main Export)
 * Wraps the 3D scene with Canvas, lighting, and camera controls
 * 
 * @param {Array} visemes - Array of ALL visemes with timestamps
 * @param {HTMLAudioElement} audioElement - The audio element playing speech
 * @param {string} modelUrl - Path to the avatar .glb file (dynamic)
 */
export default function Avatar({ visemes, audioElement, modelUrl }) {
  return (
    <div className="canvas-container">
      <Canvas
        camera={{ 
          position: [0, 0.3, 1.2],
          fov: 50 
        }}
        style={{ background: 'transparent' }}
      >
        {/* Lighting Setup - Three-point lighting for good visibility */}
        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 5, 5]} intensity={1} />
        <pointLight position={[-5, 5, 5]} intensity={0.5} />

        {/* The 3D Avatar Model */}
        <AvatarModel visemes={visemes} audioElement={audioElement} modelUrl={modelUrl} />

        {/* Camera Controls - Allow user to rotate/zoom the avatar */}
        <OrbitControls
          enablePan={false}
          enableZoom={true}
          minDistance={0.8}
          maxDistance={3}
          target={[0, 0.2, 0]}
        />
      </Canvas>
    </div>
  );
}

// Preload avatars for better performance
const avatarUrls = [
  'https://models.readyplayer.me/6904acde786317131cc883e1.glb',
  'https://models.readyplayer.me/69064fb348062250a4ad6174.glb'   //yeni olacak
];

avatarUrls.forEach(url => {
  useGLTF.preload(url);
});