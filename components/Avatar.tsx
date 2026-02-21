import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh, Group, MathUtils } from 'three';

interface AvatarProps {
  isSpeaking: boolean;
  isThinking: boolean;
  isListening: boolean;
}

const Avatar: React.FC<AvatarProps> = ({ isSpeaking, isThinking, isListening }) => {
  // Rig references
  const groupRef = useRef<Group>(null);
  const spineRef = useRef<Group>(null);
  const headRef = useRef<Group>(null);
  const leftArmGroupRef = useRef<Group>(null);
  const rightArmGroupRef = useRef<Group>(null);
  const mouthRef = useRef<Mesh>(null);
  const leftEyeGroupRef = useRef<Group>(null);
  const rightEyeGroupRef = useRef<Group>(null);
  
  // Animation logic refs
  const nextBlinkTime = useRef(0);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const safeDelta = Math.min(delta, 0.1); 
    const speed = 5 * safeDelta;
    
    // Mouse interaction (normalized -1 to 1)
    const mouseX = state.pointer.x || 0;
    const mouseY = state.pointer.y || 0;

    // --- Organic Noise/Physics Layers ---
    const noiseX = Math.sin(t * 1.3) * Math.cos(t * 2.8) * 0.02;
    const noiseY = Math.cos(t * 0.9) * Math.sin(t * 3.1) * 0.02;

    // --- Target Values ---
    
    // 1. Posture (Feminine/Elegant)
    // Sits upright, slight breathing motion
    let targetSpineRotX = 0.05 + Math.sin(t * 1) * 0.01; 
    let targetSpineRotY = 0;
    
    // 2. Head Tracking
    // Tracks mouse but with elegant limits
    let targetHeadRotX = -mouseY * 0.15 + noiseX;
    let targetHeadRotY = mouseX * 0.2 + noiseY;
    let targetHeadRotZ = Math.sin(t * 0.5) * 0.01; 
    
    // 3. Arms (Elegant pose - hands clasping or resting)
    let targetLeftArmRotX = -0.3;
    let targetLeftArmRotZ = 0.4; 
    let targetRightArmRotX = -0.3;
    let targetRightArmRotZ = -0.4; 
    
    // 4. Facial Features
    let targetMouthScaleY = 0.1;
    let targetMouthScaleX = 1.0; 
    
    let targetFloatY = Math.sin(t * 1) * 0.002;

    // --- State Overrides ---

    if (isListening) {
      // Leaning forward slightly, attentive
      targetSpineRotX = 0.15; 
      targetHeadRotX = -0.05 + (-mouseY * 0.2); 
      targetHeadRotY = mouseX * 0.3; 
      
      // Arms closer
      targetLeftArmRotX = -0.8; 
      targetLeftArmRotZ = 0.4;
      targetRightArmRotX = -0.8;
      targetRightArmRotZ = -0.4;
    } 
    else if (isThinking) {
      // Looking up/away
      targetSpineRotX = -0.05; 
      targetHeadRotX = 0.15 + noiseX; 
      targetHeadRotY = 0.25 + noiseY; 
      targetHeadRotZ = 0.1; 
      
      // Hand to chin gesture
      targetRightArmRotX = -1.9; 
      targetRightArmRotZ = -0.3;
      targetLeftArmRotX = -0.2; // Relaxed left
    } 
    else if (isSpeaking) {
      // Active movement
      targetSpineRotX = 0.05 + Math.sin(t * 4) * 0.02; 
      
      targetHeadRotX = Math.sin(t * 8) * 0.03; 
      targetHeadRotY = Math.sin(t * 0.5) * 0.1;

      // Lip Sync Animation
      // Base sine wave + complex noise for vowels/consonants
      const jawOpen = 0.15 + Math.abs(Math.sin(t * 12)) * 0.25;
      targetMouthScaleY = jawOpen;
      targetMouthScaleX = 1.0 - (targetMouthScaleY - 0.1) * 0.6;

      // Gentle Gestures Cycle
      const cycle = Math.floor(t / 2.5) % 3;
      if (cycle === 0) {
        // Open hands
        targetLeftArmRotX = -0.6;
        targetLeftArmRotZ = 0.6;
        targetRightArmRotX = -0.6;
        targetRightArmRotZ = -0.6;
      } else if (cycle === 1) {
        // One hand emphasis
        targetRightArmRotX = -1.0;
        targetRightArmRotZ = -0.4;
        targetLeftArmRotX = -0.4; 
      } else {
        // Neutral explanation
        targetLeftArmRotX = -0.8;
        targetLeftArmRotZ = 0.3;
        targetRightArmRotX = -0.8;
        targetRightArmRotZ = -0.3;
      }
    }

    // --- Blinking Logic ---
    if (t > nextBlinkTime.current) {
        nextBlinkTime.current = t + 2 + Math.random() * 4;
    }
    const blinkDuration = 0.12;
    const timeUntilNext = nextBlinkTime.current - t;
    const isBlinkingNow = timeUntilNext < blinkDuration && timeUntilNext > 0;
    const targetEyeScaleY = isBlinkingNow ? 0.05 : 1;

    // --- Apply Animations (Lerp) ---
    const safeLerp = (current: number, target: number, alpha: number) => MathUtils.lerp(current, target, Math.min(alpha, 1));
    
    // Speeds
    const bodySpeed = speed * 0.8; 
    const headSpeed = speed * 1.0; 
    const armSpeed = speed * 0.8; 

    if (groupRef.current) groupRef.current.position.y = safeLerp(groupRef.current.position.y, targetFloatY, bodySpeed);
    
    if (spineRef.current) {
        spineRef.current.rotation.x = safeLerp(spineRef.current.rotation.x, targetSpineRotX, bodySpeed);
        spineRef.current.rotation.y = safeLerp(spineRef.current.rotation.y, targetSpineRotY, bodySpeed);
    }

    if (headRef.current) {
        headRef.current.rotation.x = safeLerp(headRef.current.rotation.x, targetHeadRotX, headSpeed);
        headRef.current.rotation.y = safeLerp(headRef.current.rotation.y, targetHeadRotY, headSpeed);
        headRef.current.rotation.z = safeLerp(headRef.current.rotation.z, targetHeadRotZ, headSpeed);
    }

    if (leftArmGroupRef.current) {
        leftArmGroupRef.current.rotation.x = safeLerp(leftArmGroupRef.current.rotation.x, targetLeftArmRotX, armSpeed);
        leftArmGroupRef.current.rotation.z = safeLerp(leftArmGroupRef.current.rotation.z, targetLeftArmRotZ, armSpeed);
    }

    if (rightArmGroupRef.current) {
        rightArmGroupRef.current.rotation.x = safeLerp(rightArmGroupRef.current.rotation.x, targetRightArmRotX, armSpeed);
        rightArmGroupRef.current.rotation.z = safeLerp(rightArmGroupRef.current.rotation.z, targetRightArmRotZ, armSpeed);
    }

    if (mouthRef.current) {
        mouthRef.current.scale.y = safeLerp(mouthRef.current.scale.y, targetMouthScaleY, speed * 3);
        mouthRef.current.scale.x = safeLerp(mouthRef.current.scale.x, targetMouthScaleX, speed * 3);
    }
    
    if (leftEyeGroupRef.current) leftEyeGroupRef.current.scale.y = safeLerp(leftEyeGroupRef.current.scale.y, targetEyeScaleY, speed * 12);
    if (rightEyeGroupRef.current) rightEyeGroupRef.current.scale.y = safeLerp(rightEyeGroupRef.current.scale.y, targetEyeScaleY, speed * 12);
  });

  // --- PALETTE FROM IMAGE ---
  const SKIN_COLOR = "#fff1e6"; // Porcelain/Fair
  const HAIR_COLOR = "#dcb163"; // Golden/Dark Blonde
  const HAIR_HIGHLIGHT = "#f3e1b6"; // Light Blonde bangs
  const DRESS_MAIN = "#0f766e"; // Emerald Teal/Green
  const DRESS_LACE = "#99f6e4"; // Light Aqua/Mint Lace
  const LIP_COLOR = "#f472b6"; // Soft Pink
  const EYE_COLOR = "#3b82f6"; // Bright Blue

  return (
    <group ref={groupRef} position={[0, -0.5, 0]}>
      {/* --- LEGS / SKIRT BASE (Sitting) --- */}
      <group position={[0, -0.4, 0.1]}>
         {/* Skirt draping */}
          <mesh position={[0, -0.1, 0.35]} rotation={[0.2, 0, 0]}>
             <boxGeometry args={[0.55, 0.15, 0.6]} />
             <meshStandardMaterial color={DRESS_MAIN} /> 
          </mesh>
          {/* Legs Skin */}
          <mesh position={[-0.15, -0.65, 0.6]}>
             <cylinderGeometry args={[0.06, 0.045, 0.6]} />
             <meshStandardMaterial color={SKIN_COLOR} />
          </mesh>
           <mesh position={[0.15, -0.65, 0.6]}>
             <cylinderGeometry args={[0.06, 0.045, 0.6]} />
             <meshStandardMaterial color={SKIN_COLOR} />
          </mesh>
      </group>

      <group ref={spineRef}>
          
        {/* --- HEAD GROUP --- */}
        <group ref={headRef} position={[0, 0.58, 0]}>
            {/* Face Shape - Tapered chin for "Pretty" anime/stylized look */}
            <mesh position={[0, 0, 0]}>
                <sphereGeometry args={[0.27, 32, 32]} />
                <meshStandardMaterial color={SKIN_COLOR} roughness={0.4} />
            </mesh>
             {/* Jaw/Chin Refinement */}
             <mesh position={[0, -0.22, 0.08]} rotation={[0.4, 0, 0]} scale={[1, 0.6, 1]}>
                <sphereGeometry args={[0.18, 24, 24]} />
                <meshStandardMaterial color={SKIN_COLOR} roughness={0.4} />
            </mesh>

            {/* --- HAIR --- */}
            <group position={[0, 0.05, -0.05]}>
                {/* Main Skull Cap */}
                <mesh position={[0, 0.05, -0.05]}>
                    <sphereGeometry args={[0.295, 32, 32]} />
                    <meshStandardMaterial color={HAIR_COLOR} roughness={0.5} />
                </mesh>
                
                {/* Bangs - The signature swoop from reference */}
                {/* Left Swoop */}
                <mesh position={[-0.12, 0.18, 0.23]} rotation={[0.2, 0.2, 0.4]} scale={[1, 0.8, 0.4]}>
                    <sphereGeometry args={[0.13, 24, 24]} />
                    <meshStandardMaterial color={HAIR_HIGHLIGHT} />
                </mesh>
                 {/* Right Swoop */}
                <mesh position={[0.12, 0.18, 0.23]} rotation={[0.2, -0.2, -0.4]} scale={[1, 0.8, 0.4]}>
                    <sphereGeometry args={[0.13, 24, 24]} />
                    <meshStandardMaterial color={HAIR_HIGHLIGHT} />
                </mesh>
                {/* Center Wisps */}
                <mesh position={[0, 0.16, 0.25]} rotation={[0, 0, 0]} scale={[1, 1, 0.2]}>
                    <sphereGeometry args={[0.1, 16, 16]} />
                    <meshStandardMaterial color={HAIR_HIGHLIGHT} />
                </mesh>

                {/* Side Braid (Left side based on ref usually, or right) */}
                {/* Let's put it on the Left shoulder for visibility */}
                <group position={[0.28, -0.25, 0.1]} rotation={[0, 0, -0.2]}>
                    <mesh position={[0, 0, 0]}>
                        <sphereGeometry args={[0.09]} />
                        <meshStandardMaterial color={HAIR_COLOR} />
                    </mesh>
                    <mesh position={[0.02, -0.13, 0]}>
                        <sphereGeometry args={[0.08]} />
                        <meshStandardMaterial color={HAIR_COLOR} />
                    </mesh>
                    <mesh position={[-0.01, -0.25, 0.02]}>
                        <sphereGeometry args={[0.075]} />
                        <meshStandardMaterial color={HAIR_HIGHLIGHT} />
                    </mesh>
                    <mesh position={[0.01, -0.36, 0]}>
                        <sphereGeometry args={[0.07]} />
                        <meshStandardMaterial color={HAIR_COLOR} />
                    </mesh>
                    {/* Braid Tail */}
                    <mesh position={[0, -0.5, 0]} rotation={[0,0,0.1]}>
                        <coneGeometry args={[0.06, 0.25, 16]} />
                        <meshStandardMaterial color={HAIR_COLOR} />
                    </mesh>
                </group>

                 {/* Volume at Back */}
                 <mesh position={[0, -0.1, -0.2]} rotation={[0.2, 0, 0]}>
                     <sphereGeometry args={[0.25, 24, 24]} />
                     <meshStandardMaterial color={HAIR_COLOR} />
                 </mesh>
                 <mesh position={[0, -0.4, -0.15]} rotation={[0.1, 0, 0]}>
                     <cylinderGeometry args={[0.15, 0.2, 0.5]} />
                     <meshStandardMaterial color={HAIR_COLOR} />
                 </mesh>
            </group>
            
            {/* Eyes Group (Left) */}
            <group ref={leftEyeGroupRef} position={[-0.11, 0, 0.22]}>
                {/* Eye Socket/Sclera - Slightly larger for "Pretty" look */}
                <mesh scale={[1.1, 0.9, 1]}>
                    <sphereGeometry args={[0.06, 24, 24]} />
                    <meshStandardMaterial color="white" />
                </mesh>
                {/* Iris */}
                <mesh position={[0, 0, 0.05]} scale={[1, 1, 0.2]}>
                    <sphereGeometry args={[0.035, 24, 24]} />
                    <meshStandardMaterial color={EYE_COLOR} />
                </mesh>
                {/* Pupil */}
                <mesh position={[0, 0, 0.055]} scale={[1, 1, 0.2]}>
                    <sphereGeometry args={[0.015, 16, 16]} />
                    <meshStandardMaterial color="#0f172a" />
                </mesh>
                {/* Eye Highlights (Anime style shine) */}
                <mesh position={[-0.015, 0.015, 0.06]} scale={[1, 1, 0.2]}>
                     <sphereGeometry args={[0.008, 8, 8]} />
                     <meshBasicMaterial color="white" />
                </mesh>
                {/* Eyelash/Eyeliner - Thick upper lash */}
                 <mesh position={[0, 0.045, 0.04]} rotation={[0, 0, 0.15]}>
                    <boxGeometry args={[0.1, 0.015, 0.02]} />
                    <meshStandardMaterial color="#1f2937" />
                 </mesh>
            </group>

            {/* Eyes Group (Right) */}
            <group ref={rightEyeGroupRef} position={[0.11, 0, 0.22]}>
                 {/* Sclera */}
                 <mesh scale={[1.1, 0.9, 1]}>
                    <sphereGeometry args={[0.06, 24, 24]} />
                    <meshStandardMaterial color="white" />
                </mesh>
                {/* Iris */}
                <mesh position={[0, 0, 0.05]} scale={[1, 1, 0.2]}>
                    <sphereGeometry args={[0.035, 24, 24]} />
                    <meshStandardMaterial color={EYE_COLOR} />
                </mesh>
                 {/* Pupil */}
                <mesh position={[0, 0, 0.055]} scale={[1, 1, 0.2]}>
                    <sphereGeometry args={[0.015, 16, 16]} />
                    <meshStandardMaterial color="#0f172a" />
                </mesh>
                {/* Highlight */}
                <mesh position={[0.015, 0.015, 0.06]} scale={[1, 1, 0.2]}>
                     <sphereGeometry args={[0.008, 8, 8]} />
                     <meshBasicMaterial color="white" />
                </mesh>
                 {/* Eyelash/Eyeliner */}
                 <mesh position={[0, 0.045, 0.04]} rotation={[0, 0, -0.15]}>
                    <boxGeometry args={[0.1, 0.015, 0.02]} />
                    <meshStandardMaterial color="#1f2937" />
                 </mesh>
            </group>
            
            {/* Eyebrows - Subtle and feminine */}
            <mesh position={[-0.11, 0.12, 0.25]} rotation={[0, 0, 0.1]}>
                <boxGeometry args={[0.09, 0.006, 0.005]} />
                <meshStandardMaterial color="#b45309" /> 
            </mesh>
            <mesh position={[0.11, 0.12, 0.25]} rotation={[0, 0, -0.1]}>
                <boxGeometry args={[0.09, 0.006, 0.005]} />
                <meshStandardMaterial color="#b45309" />
            </mesh>

            {/* Mouth - Soft pink, petite */}
            <mesh ref={mouthRef} position={[0, -0.18, 0.24]}>
                <sphereGeometry args={[0.055, 16, 16]} />
                <meshStandardMaterial color={LIP_COLOR} />
                <mesh scale={[1, 0.1, 1]} position={[0, 0, 0.01]}>
                     <boxGeometry args={[0.07, 0.02, 0.01]} />
                     <meshStandardMaterial color="#be123c" /> {/* Darker inner lip */}
                </mesh>
            </mesh>

            {/* Blush - Cute factor */}
             <mesh position={[-0.16, -0.09, 0.19]}>
                <circleGeometry args={[0.06, 16]} />
                <meshBasicMaterial color="#fda4af" transparent opacity={0.3} />
            </mesh>
             <mesh position={[0.16, -0.09, 0.19]}>
                <circleGeometry args={[0.06, 16]} />
                <meshBasicMaterial color="#fda4af" transparent opacity={0.3} />
            </mesh>
        </group>

        {/* --- BODY GROUP (Dress) --- */}
        <group position={[0, -0.1, 0]}>
            {/* High Neck Collar */}
            <mesh position={[0, 0.38, 0]}>
                <cylinderGeometry args={[0.15, 0.18, 0.1]} />
                <meshStandardMaterial color={DRESS_MAIN} />
            </mesh>
            {/* Collar Lace Detail */}
             <mesh position={[0, 0.41, 0.01]}>
                <torusGeometry args={[0.155, 0.01, 8, 32]} />
                <meshStandardMaterial color={DRESS_LACE} />
            </mesh>

            {/* Main Bodice - Fitted */}
            <mesh position={[0, 0.05, 0]}>
                <cylinderGeometry args={[0.2, 0.25, 0.6]} />
                <meshStandardMaterial color={DRESS_MAIN} />
            </mesh>

            {/* Chest Lace Decoration (Floral/Green patterns simulation) */}
            <group position={[0, 0.18, 0.2]} rotation={[0.2, 0, 0]}>
                 <mesh position={[0, 0.05, 0]}>
                    <sphereGeometry args={[0.03]} />
                    <meshStandardMaterial color={DRESS_LACE} />
                 </mesh>
                 <mesh position={[-0.05, 0, 0]}>
                    <sphereGeometry args={[0.025]} />
                    <meshStandardMaterial color="#2dd4bf" />
                 </mesh>
                  <mesh position={[0.05, 0, 0]}>
                    <sphereGeometry args={[0.025]} />
                    <meshStandardMaterial color="#2dd4bf" />
                 </mesh>
                 {/* Vertical line detail */}
                  <mesh position={[0, -0.1, -0.01]}>
                     <boxGeometry args={[0.02, 0.3, 0.01]} />
                     <meshStandardMaterial color={DRESS_LACE} />
                 </mesh>
            </group>
        </group>

        {/* --- ARMS --- */}
        {/* Left Arm Rig */}
        <group ref={leftArmGroupRef} position={[-0.22, 0.28, 0]}>
             {/* Shoulder/Cap Sleeve */}
            <mesh position={[-0.05, 0, 0]}>
                <sphereGeometry args={[0.11]} />
                <meshStandardMaterial color={DRESS_MAIN} />
            </mesh>
            {/* Lace edge on sleeve */}
            <mesh position={[-0.08, -0.08, 0]} rotation={[0,0,0.5]}>
                <torusGeometry args={[0.08, 0.01, 8, 16]} />
                <meshStandardMaterial color={DRESS_LACE} />
            </mesh>
            {/* Arm Skin */}
            <mesh position={[-0.1, -0.35, 0.05]} rotation={[0, 0, 0.1]}>
                <cylinderGeometry args={[0.06, 0.05, 0.55]} />
                <meshStandardMaterial color={SKIN_COLOR} /> 
            </mesh>
             {/* Hand */}
            <mesh position={[-0.13, -0.65, 0.08]}>
                 <sphereGeometry args={[0.06]} />
                 <meshStandardMaterial color={SKIN_COLOR} />
            </mesh>
        </group>

        {/* Right Arm Rig */}
        <group ref={rightArmGroupRef} position={[0.22, 0.28, 0]}>
             {/* Shoulder/Cap Sleeve */}
             <mesh position={[0.05, 0, 0]}>
                <sphereGeometry args={[0.11]} />
                <meshStandardMaterial color={DRESS_MAIN} />
            </mesh>
            {/* Lace edge */}
            <mesh position={[0.08, -0.08, 0]} rotation={[0,0,-0.5]}>
                <torusGeometry args={[0.08, 0.01, 8, 16]} />
                <meshStandardMaterial color={DRESS_LACE} />
            </mesh>
             {/* Arm Skin */}
            <mesh position={[0.1, -0.35, 0.05]} rotation={[0, 0, -0.1]}>
                <cylinderGeometry args={[0.06, 0.05, 0.55]} />
                <meshStandardMaterial color={SKIN_COLOR} />
            </mesh>
            {/* Hand */}
            <mesh position={[0.13, -0.65, 0.08]}>
                 <sphereGeometry args={[0.06]} />
                 <meshStandardMaterial color={SKIN_COLOR} />
            </mesh>
        </group>

      </group>
    </group>
  );
};

export default Avatar;