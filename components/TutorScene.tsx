import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, Float, Text } from '@react-three/drei';
import Avatar from './Avatar';
import { Group, Mesh, MathUtils, Vector3 } from 'three';

interface TutorSceneProps {
  isSpeaking: boolean;
  isThinking: boolean;
  isListening: boolean;
  visualization?: string;
}

// --- VISUALIZERS ---

// 1. Oscillation (Pendulum)
const OscillationVisualizer = () => {
    const bobRef = useRef<Group>(null);
    useFrame((state) => {
        const t = state.clock.getElapsedTime();
        if (bobRef.current) {
            const angle = Math.sin(t * 2) * 0.5;
            bobRef.current.rotation.z = angle;
        }
    });

    return (
        <group scale={0.8}> 
            <mesh position={[0, 0, 0]}>
                <boxGeometry args={[0.4, 0.05, 0.4]} />
                <meshStandardMaterial color="#333" />
            </mesh>
            <mesh position={[0, 0.5, 0]}>
                <cylinderGeometry args={[0.02, 0.02, 1]} />
                <meshStandardMaterial color="#555" />
            </mesh>
            <mesh position={[0.25, 1, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.02, 0.02, 0.5]} />
                <meshStandardMaterial color="#555" />
            </mesh>
            <group ref={bobRef} position={[0.5, 1, 0]}>
                 <mesh position={[0, -0.4, 0]}>
                    <cylinderGeometry args={[0.005, 0.005, 0.8]} />
                    <meshStandardMaterial color="#ccc" />
                 </mesh>
                 <mesh position={[0, -0.8, 0]}>
                    <sphereGeometry args={[0.15]} />
                    <meshStandardMaterial color="#ef4444" metalness={0.8} roughness={0.2} />
                 </mesh>
            </group>
            <Text position={[0, 1.2, 0]} fontSize={0.15} color="#1e293b" anchorX="center" anchorY="middle">
                Pendulum
            </Text>
        </group>
    );
};

// 2. Electrostatics (Charges)
const ElectrostaticsVisualizer = () => {
    const particles = useMemo(() => {
        return new Array(8).fill(0).map((_, i) => ({
            offset: i * (Math.PI * 2) / 8,
            speed: 0.5 + Math.random() * 0.5
        }));
    }, []);

    const Particles = () => {
        const groupRef = useRef<Group>(null);
        useFrame((state) => {
            const t = state.clock.getElapsedTime();
            if(groupRef.current) {
                groupRef.current.children.forEach((child, i) => {
                    const p = particles[i];
                    const progress = (t * p.speed + p.offset) % 1;
                    const x = MathUtils.lerp(-0.6, 0.6, progress);
                    const y = Math.sin(progress * Math.PI) * 0.3 * (i % 2 === 0 ? 1 : -1); 
                    child.position.set(x, y, 0);
                    const scale = Math.sin(progress * Math.PI) * 0.05 + 0.02;
                    child.scale.setScalar(scale);
                });
            }
        });
        return (
            <group ref={groupRef}>
                {particles.map((_, i) => (
                    <mesh key={i}>
                        <sphereGeometry args={[0.1]} />
                        <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.5} />
                    </mesh>
                ))}
            </group>
        )
    }

    return (
        <group scale={0.8}>
             {/* Positive Charge */}
            <Float speed={2} rotationIntensity={0.2} floatIntensity={0.2}>
                <mesh position={[0.7, 0, 0]}>
                    <sphereGeometry args={[0.25, 32, 32]} />
                    <meshStandardMaterial color="#ef4444" roughness={0.3} />
                </mesh>
                <Text position={[0.7, 0, 0.26]} fontSize={0.2} color="white">+</Text>
            </Float>

            {/* Negative Charge */}
            <Float speed={2.5} rotationIntensity={0.2} floatIntensity={0.2}>
                <mesh position={[-0.7, 0, 0]}>
                    <sphereGeometry args={[0.25, 32, 32]} />
                    <meshStandardMaterial color="#3b82f6" roughness={0.3} />
                </mesh>
                <Text position={[-0.7, 0.02, 0.26]} fontSize={0.3} color="white">-</Text>
            </Float>

            {/* Field Lines representation */}
            <Particles />
            
             <Text position={[0, -0.5, 0]} fontSize={0.15} color="#1e293b" anchorX="center" anchorY="middle">
                Electrostatics
            </Text>
        </group>
    );
};

// 3. Motion (Ramp/Physics)
const MotionVisualizer = () => {
    const boxRef = useRef<Group>(null);
    useFrame((state) => {
        const t = state.clock.getElapsedTime();
        if (boxRef.current) {
            // Loop animation: slide down ramp
            const duration = 2;
            const progress = (t % duration) / duration;
            // Ramp is roughly -1 to 1 in length
            // Start at top (-0.8, 0.8), End at bottom (1, -0.2)
            const x = MathUtils.lerp(-0.7, 1.0, progress);
            const y = MathUtils.lerp(0.7, -0.2, progress);
            
            boxRef.current.position.set(x, y, 0);
            
            // Rotate box slightly as it slides (tumbling or friction)
            boxRef.current.rotation.z = -0.5; // Match ramp angle
        }
    });

    return (
        <group scale={0.7}>
            {/* Ramp */}
            <mesh rotation={[0, 0, -0.5]} position={[0, 0, 0]}>
                <boxGeometry args={[2.5, 0.1, 0.8]} />
                <meshStandardMaterial color="#475569" />
            </mesh>
            
            {/* Sliding Box */}
            <group ref={boxRef}>
                <mesh position={[0, 0.15, 0]}>
                    <boxGeometry args={[0.3, 0.3, 0.3]} />
                    <meshStandardMaterial color="#f59e0b" />
                </mesh>
            </group>

            {/* Base */}
            <mesh position={[0, -1, 0]}>
                <cylinderGeometry args={[1, 1, 0.1, 32]} />
                <meshStandardMaterial color="#cbd5e1" />
            </mesh>

             <Text position={[0, 1.2, 0]} fontSize={0.2} color="#1e293b" anchorX="center" anchorY="middle">
                Kinematics
            </Text>
        </group>
    );
};

// 4. Cell Biology
const CellVisualizer = () => {
    const groupRef = useRef<Group>(null);
    useFrame((state) => {
        if(groupRef.current) {
            groupRef.current.rotation.y += 0.005;
        }
    });

    return (
        <group ref={groupRef} scale={0.6}>
            {/* Outer Membrane (Cut sphere) */}
            <mesh>
                <sphereGeometry args={[1, 32, 32, 0, Math.PI * 2, 0, Math.PI * 0.75]} />
                <meshPhysicalMaterial 
                    color="#4ade80" 
                    transparent 
                    opacity={0.4} 
                    roughness={0.2} 
                    transmission={0.6}
                    thickness={0.5}
                    side={2} // Double side
                />
            </mesh>

            {/* Nucleus */}
            <mesh position={[0, 0, 0]}>
                <sphereGeometry args={[0.35, 32, 32]} />
                <meshStandardMaterial color="#9333ea" roughness={0.4} />
            </mesh>

            {/* Mitochondria 1 */}
            <mesh position={[0.5, 0.2, 0.2]} rotation={[0.5, 0.5, 0]}>
                <capsuleGeometry args={[0.08, 0.3, 4, 8]} />
                <meshStandardMaterial color="#f87171" />
            </mesh>

            {/* Mitochondria 2 */}
             <mesh position={[-0.4, 0.4, -0.3]} rotation={[1, -0.2, 0.5]}>
                <capsuleGeometry args={[0.08, 0.3, 4, 8]} />
                <meshStandardMaterial color="#f87171" />
            </mesh>

            {/* Ribosomes (Dots) */}
            {new Array(10).fill(0).map((_, i) => (
                <mesh key={i} position={[
                    (Math.random() - 0.5) * 1.2, 
                    (Math.random() - 0.5) * 0.5 + 0.2, 
                    (Math.random() - 0.5) * 1.2
                ]}>
                    <sphereGeometry args={[0.03]} />
                    <meshStandardMaterial color="white" />
                </mesh>
            ))}

            <Text position={[0, 1.3, 0]} fontSize={0.25} color="#1e293b" anchorX="center" anchorY="middle">
                Animal Cell
            </Text>
        </group>
    );
};

// 5. Human Body Structure
const HumanBodyVisualizer = () => {
    const groupRef = useRef<Group>(null);
    useFrame((state) => {
        if(groupRef.current) {
            groupRef.current.rotation.y = Math.sin(state.clock.getElapsedTime() * 0.5) * 0.2;
        }
    });

    const Bone = ({ args, position, rotation, color = "#e2e8f0" }: any) => (
        <mesh position={position} rotation={rotation}>
            <cylinderGeometry args={args} />
            <meshStandardMaterial color={color} />
        </mesh>
    );

    const Joint = ({ position }: any) => (
        <mesh position={position}>
            <sphereGeometry args={[0.12]} />
            <meshStandardMaterial color="#94a3b8" />
        </mesh>
    );

    return (
        <group ref={groupRef} scale={0.4}>
             {/* Head */}
            <mesh position={[0, 3.5, 0]}>
                <sphereGeometry args={[0.5, 16, 16]} />
                <meshStandardMaterial color="#e2e8f0" />
            </mesh>
            
            {/* Spine */}
            <Bone args={[0.15, 0.15, 1.5]} position={[0, 2.5, 0]} />
            
            {/* Hips */}
            <mesh position={[0, 1.7, 0]} scale={[1, 0.5, 0.5]}>
                 <boxGeometry args={[1, 1, 1]} />
                 <meshStandardMaterial color="#94a3b8" />
            </mesh>

            {/* Shoulders */}
            <Bone args={[0.1, 0.1, 1.6]} position={[0, 3.2, 0]} rotation={[0, 0, Math.PI / 2]} color="#94a3b8"/>

            {/* Arm Left */}
            <Joint position={[-0.9, 3.2, 0]} />
            <Bone args={[0.1, 0.08, 1]} position={[-0.9, 2.6, 0]} />
            <Joint position={[-0.9, 2.0, 0]} />
            <Bone args={[0.08, 0.06, 1]} position={[-1.1, 1.5, 0.2]} rotation={[0, 0, 0.2]} />

            {/* Arm Right */}
            <Joint position={[0.9, 3.2, 0]} />
            <Bone args={[0.1, 0.08, 1]} position={[0.9, 2.6, 0]} />
            <Joint position={[0.9, 2.0, 0]} />
            <Bone args={[0.08, 0.06, 1]} position={[1.1, 1.5, 0.2]} rotation={[0, 0, -0.2]} />

            {/* Leg Left */}
            <Joint position={[-0.4, 1.5, 0]} />
            <Bone args={[0.12, 0.1, 1.2]} position={[-0.4, 0.8, 0]} />
            <Joint position={[-0.4, 0.2, 0]} />
            <Bone args={[0.1, 0.08, 1.2]} position={[-0.4, -0.5, 0]} />

            {/* Leg Right */}
            <Joint position={[0.4, 1.5, 0]} />
            <Bone args={[0.12, 0.1, 1.2]} position={[0.4, 0.8, 0]} />
            <Joint position={[0.4, 0.2, 0]} />
            <Bone args={[0.1, 0.08, 1.2]} position={[0.4, -0.5, 0]} />

             <Text position={[0, 4.2, 0]} fontSize={0.5} color="#1e293b" anchorX="center" anchorY="middle">
                Anatomy
            </Text>
        </group>
    )
}

// 6. Computer Architecture
const ComputerVisualizer = () => {
    // Data packets simulation
    const packets = useMemo(() => new Array(6).fill(0).map((_, i) => ({
        offset: i * 0.2,
        path: i % 2 === 0 ? 1 : -1 // 1: RAM->CPU, -1: CPU->RAM
    })), []);
    
    const Packet = ({ offset, path }: {offset: number, path: number}) => {
        const meshRef = useRef<Mesh>(null);
        useFrame((state) => {
            if(meshRef.current) {
                // Cycle 0 to 1
                const t = (state.clock.getElapsedTime() * 0.8 + offset) % 1;
                // Path: RAM (approx -0.6, 0, 0) to CPU (0.4, 0, 0) relative to board center
                const ramX = -0.6; 
                const cpuX = 0.4;
                const pos = path > 0 
                    ? MathUtils.lerp(ramX, cpuX, t) 
                    : MathUtils.lerp(cpuX, ramX, t);
                
                meshRef.current.position.set(pos, 0.1, 0);
                
                // Blink opacity
                const material = meshRef.current.material as any;
                if(material) material.opacity = 0.5 + Math.sin(t * Math.PI * 2) * 0.5;
            }
        });
        return (
            <mesh ref={meshRef}>
                <boxGeometry args={[0.06, 0.06, 0.06]} />
                <meshBasicMaterial color={path > 0 ? "#00ff00" : "#3b82f6"} transparent />
            </mesh>
        )
    }

    return (
            <group scale={0.7} rotation={[0.4, -0.3, 0]}>
            {/* PCB Board */}
            <mesh position={[0, -0.05, 0]}>
                <boxGeometry args={[1.8, 0.05, 1.2]} />
                <meshStandardMaterial color="#064e3b" roughness={0.3} />
            </mesh>
            
            {/* CPU Socket/CPU */}
            <group position={[0.4, 0.05, 0]}>
                <mesh>
                        <boxGeometry args={[0.5, 0.05, 0.5]} />
                        <meshStandardMaterial color="#1f2937" metalness={0.6} />
                </mesh>
                <mesh position={[0, 0.03, 0]}>
                        <boxGeometry args={[0.3, 0.02, 0.3]} />
                        <meshStandardMaterial color="#94a3b8" metalness={0.9} />
                </mesh>
                <Text position={[0, 0.15, 0]} fontSize={0.15} rotation={[-Math.PI/4,0,0]} color="white">CPU</Text>
            </group>

            {/* RAM Slots */}
            <group position={[-0.6, 0.15, 0]}>
                    <mesh position={[0, 0, -0.2]}>
                    <boxGeometry args={[0.05, 0.3, 0.8]} />
                    <meshStandardMaterial color="#1e40af" />
                    </mesh>
                    <mesh position={[0, 0, 0.2]}>
                    <boxGeometry args={[0.05, 0.3, 0.8]} />
                    <meshStandardMaterial color="#1e40af" />
                    </mesh>
                    <Text position={[0, 0.3, 0]} fontSize={0.15} rotation={[0,Math.PI/2,0]} color="white">RAM</Text>
            </group>

            {/* Traces */}
            <mesh position={[-0.1, 0.01, 0]} rotation={[-Math.PI/2, 0, 0]}>
                <planeGeometry args={[0.8, 0.4]} />
                <meshStandardMaterial color="#047857" />
            </mesh>

            {/* Data Packets */}
            {packets.map((p, i) => <Packet key={i} {...p} />)}

            <Text position={[0, 0.8, 0]} fontSize={0.2} color="#1e293b" anchorX="center" anchorY="middle">
                CPU Operations
            </Text>
            </group>
    )
}

// 7. Nuclear Fission and Fusion
const NuclearVisualizer = () => {
    const fusionRef = useRef<Group>(null);
    const fissionRef = useRef<Group>(null);

    useFrame((state) => {
        const t = state.clock.getElapsedTime();
        const cycle = t % 4; // 4 second loop cycle

        // --- FUSION (Left Side) ---
        // Two atoms merge into one
        if (fusionRef.current) {
            const atom1 = fusionRef.current.children[0];
            const atom2 = fusionRef.current.children[1];
            const product = fusionRef.current.children[2];
            const energy = fusionRef.current.children[3];

            if (cycle < 2.5) {
                // Merging phase
                const progress = cycle / 2.5;
                atom1.visible = true;
                atom2.visible = true;
                product.visible = false;
                energy.visible = false;

                // Move towards center
                atom1.position.x = MathUtils.lerp(-0.4, -0.05, progress);
                atom2.position.x = MathUtils.lerp(0.4, 0.05, progress);
            } else {
                // Merged phase
                atom1.visible = false;
                atom2.visible = false;
                product.visible = true;
                
                // Explosion effect
                const explosionTime = cycle - 2.5;
                if (explosionTime < 0.5) {
                    energy.visible = true;
                    energy.scale.setScalar(1 + explosionTime * 3);
                    (energy.material as any).opacity = 1 - explosionTime * 2;
                } else {
                    energy.visible = false;
                }
            }
        }

        // --- FISSION (Right Side) ---
        // One atom splits into two
        if (fissionRef.current) {
            const heavyAtom = fissionRef.current.children[0];
            const frag1 = fissionRef.current.children[1];
            const frag2 = fissionRef.current.children[2];
            const neutron = fissionRef.current.children[3];

            if (cycle < 1) {
                // Stable phase
                heavyAtom.visible = true;
                frag1.visible = false;
                frag2.visible = false;
                neutron.position.x = -1.0 + cycle * 1.0; // Neutron hits atom
                neutron.visible = true;
            } else if (cycle < 4) {
                // Split phase
                heavyAtom.visible = false;
                frag1.visible = true;
                frag2.visible = true;
                neutron.visible = false;

                const progress = (cycle - 1) / 3;
                frag1.position.x = MathUtils.lerp(0, -0.4, progress);
                frag2.position.x = MathUtils.lerp(0, 0.4, progress);
            }
        }
    });

    return (
        <group scale={0.6}>
            {/* Fusion Label */}
            <Text position={[-0.8, 1.2, 0]} fontSize={0.2} color="#1e293b" anchorX="center">Fusion</Text>
            {/* Fission Label */}
            <Text position={[0.8, 1.2, 0]} fontSize={0.2} color="#1e293b" anchorX="center">Fission</Text>

            {/* Fusion Group */}
            <group ref={fusionRef} position={[-0.8, 0.5, 0]}>
                <mesh position={[-0.4, 0, 0]}>
                    <sphereGeometry args={[0.15]} />
                    <meshStandardMaterial color="#3b82f6" />
                </mesh>
                <mesh position={[0.4, 0, 0]}>
                    <sphereGeometry args={[0.15]} />
                    <meshStandardMaterial color="#3b82f6" />
                </mesh>
                <mesh position={[0, 0, 0]} visible={false}>
                    <sphereGeometry args={[0.25]} />
                    <meshStandardMaterial color="#a855f7" />
                </mesh>
                <mesh position={[0, 0, 0]} visible={false}>
                    <sphereGeometry args={[0.3]} />
                    <meshBasicMaterial color="#fcd34d" transparent opacity={0.8} />
                </mesh>
            </group>

            {/* Divider */}
            <mesh position={[0, 0.5, 0]}>
                <boxGeometry args={[0.02, 1.5, 0.02]} />
                <meshStandardMaterial color="#94a3b8" />
            </mesh>

            {/* Fission Group */}
            <group ref={fissionRef} position={[0.8, 0.5, 0]}>
                <mesh position={[0, 0, 0]}>
                    <sphereGeometry args={[0.25]} />
                    <meshStandardMaterial color="#ef4444" />
                </mesh>
                <mesh position={[0, 0, 0]} visible={false}>
                    <sphereGeometry args={[0.15]} />
                    <meshStandardMaterial color="#f97316" />
                </mesh>
                <mesh position={[0, 0, 0]} visible={false}>
                    <sphereGeometry args={[0.15]} />
                    <meshStandardMaterial color="#f97316" />
                </mesh>
                {/* Neutron */}
                <mesh position={[-1, 0, 0]}>
                    <sphereGeometry args={[0.05]} />
                    <meshStandardMaterial color="#94a3b8" />
                </mesh>
            </group>
        </group>
    );
};

// 8. States of Matter
const StatesOfMatterVisualizer = () => {
    // Generate particles for each state
    const solidParticles = useMemo(() => {
        const p = [];
        for(let x=0; x<3; x++) 
            for(let y=0; y<3; y++) 
                for(let z=0; z<3; z++) 
                    p.push({x: (x-1)*0.25, y: (y-1)*0.25, z: (z-1)*0.25});
        return p;
    }, []);

    const liquidParticles = useMemo(() => new Array(27).fill(0).map(() => ({
        x: (Math.random() - 0.5) * 0.6,
        y: (Math.random() - 0.5) * 0.3 - 0.2, // Lower
        speed: Math.random() * 0.5 + 0.5
    })), []);

    const gasParticles = useMemo(() => new Array(15).fill(0).map(() => ({
        x: (Math.random() - 0.5) * 0.8,
        y: (Math.random() - 0.5) * 0.8,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
    })), []);

    const Solid = ({ particles }: any) => {
        const groupRef = useRef<Group>(null);
        useFrame((state) => {
            if (groupRef.current) {
                // Vibration
                groupRef.current.position.y = Math.sin(state.clock.getElapsedTime() * 10) * 0.01;
            }
        });
        return (
            <group ref={groupRef}>
                {particles.map((p: any, i: number) => (
                    <mesh key={i} position={[p.x, p.y, p.z]}>
                        <sphereGeometry args={[0.08]} />
                        <meshStandardMaterial color="#3b82f6" />
                    </mesh>
                ))}
            </group>
        );
    };

    const Liquid = ({ particles }: any) => {
        const groupRef = useRef<Group>(null);
        useFrame((state) => {
            if (groupRef.current) {
                const t = state.clock.getElapsedTime();
                groupRef.current.children.forEach((child, i) => {
                    const p = particles[i];
                    // Flowing motion
                    child.position.x = p.x + Math.sin(t * p.speed + i) * 0.1;
                    child.position.y = p.y + Math.cos(t * p.speed + i) * 0.05;
                });
            }
        });
        return (
            <group ref={groupRef}>
                {particles.map((_: any, i: number) => (
                    <mesh key={i}>
                        <sphereGeometry args={[0.07]} />
                        <meshStandardMaterial color="#60a5fa" transparent opacity={0.8} />
                    </mesh>
                ))}
            </group>
        );
    };

    const Gas = ({ particles }: any) => {
        const groupRef = useRef<Group>(null);
        useFrame((state, delta) => {
            if (groupRef.current) {
                const t = state.clock.getElapsedTime();
                groupRef.current.children.forEach((child, i) => {
                    const p = particles[i];
                    // Chaotic motion wrapping around box
                    const range = 0.4;
                    child.position.x = ((p.x + t * p.vx * 0.5 + range) % (range * 2)) - range;
                    child.position.y = ((p.y + t * p.vy * 0.5 + range) % (range * 2)) - range;
                });
            }
        });
        return (
            <group ref={groupRef}>
                {particles.map((_: any, i: number) => (
                    <mesh key={i}>
                        <sphereGeometry args={[0.06]} />
                        <meshStandardMaterial color="#93c5fd" opacity={0.6} transparent />
                    </mesh>
                ))}
            </group>
        );
    };

    return (
        <group scale={0.55} position={[0, 0.2, 0]}>
             {/* Labels */}
             <Text position={[-1.2, 1.2, 0]} fontSize={0.2} color="#1e293b">Solid</Text>
             <Text position={[0, 1.2, 0]} fontSize={0.2} color="#1e293b">Liquid</Text>
             <Text position={[1.2, 1.2, 0]} fontSize={0.2} color="#1e293b">Gas</Text>

             {/* Containers */}
             <mesh position={[-1.2, 0, 0]}>
                 <boxGeometry args={[0.8, 0.8, 0.8]} />
                 <meshStandardMaterial color="#cbd5e1" wireframe />
             </mesh>
             <mesh position={[0, 0, 0]}>
                 <boxGeometry args={[0.8, 0.8, 0.8]} />
                 <meshStandardMaterial color="#cbd5e1" wireframe />
             </mesh>
             <mesh position={[1.2, 0, 0]}>
                 <boxGeometry args={[0.8, 0.8, 0.8]} />
                 <meshStandardMaterial color="#cbd5e1" wireframe />
             </mesh>

             {/* Particles */}
             <group position={[-1.2, 0, 0]}><Solid particles={solidParticles}/></group>
             <group position={[0, -0.2, 0]}><Liquid particles={liquidParticles}/></group>
             <group position={[1.2, 0, 0]}><Gas particles={gasParticles}/></group>
        </group>
    )
}

// --- SCENE ---

const Classroom = () => {
    return (
        <group position={[0, -1.5, -1]}>
            {/* Back Wall */}
            <mesh position={[0, 3, -1]} receiveShadow>
                <planeGeometry args={[16, 8]} />
                <meshStandardMaterial color="#f3f4f6" /> 
            </mesh>

            {/* Floor */}
            <mesh position={[0, 0, 3]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <planeGeometry args={[16, 12]} />
                <meshStandardMaterial color="#7c2d12" /> 
            </mesh>

            {/* Chalkboard Group */}
            <group position={[0, 3, -0.9]}>
                <mesh receiveShadow>
                    <boxGeometry args={[6, 3, 0.1]} />
                    <meshStandardMaterial color="#064e3b" roughness={0.8} /> 
                </mesh>
                {/* Frame */}
                <mesh position={[0, 1.55, 0.05]}>
                    <boxGeometry args={[6.2, 0.15, 0.15]} />
                    <meshStandardMaterial color="#78350f" /> 
                </mesh>
                <mesh position={[0, -1.55, 0.1]}>
                    <boxGeometry args={[6.2, 0.2, 0.3]} />
                    <meshStandardMaterial color="#78350f" />
                </mesh>
                <mesh position={[-3.05, 0, 0.05]}>
                    <boxGeometry args={[0.15, 3.2, 0.15]} />
                    <meshStandardMaterial color="#78350f" />
                </mesh>
                <mesh position={[3.05, 0, 0.05]}>
                    <boxGeometry args={[0.15, 3.2, 0.15]} />
                    <meshStandardMaterial color="#78350f" />
                </mesh>
                <mesh position={[-2, -1.5, 0.2]} rotation={[0,0,Math.PI/2]}>
                     <cylinderGeometry args={[0.02, 0.02, 0.2]} />
                     <meshStandardMaterial color="white" />
                </mesh>
            </group>

            {/* Chair (Behind desk) */}
            <group position={[0, 0.5, 0.8]}>
                {/* Seat */}
                <mesh position={[0, 0, 0]}>
                    <boxGeometry args={[0.8, 0.1, 0.8]} />
                    <meshStandardMaterial color="#475569" />
                </mesh>
                {/* Backrest */}
                <mesh position={[0, 0.6, -0.35]}>
                     <boxGeometry args={[0.8, 1.2, 0.1]} />
                     <meshStandardMaterial color="#475569" />
                </mesh>
                {/* Legs */}
                <mesh position={[-0.35, -0.5, -0.35]}>
                    <cylinderGeometry args={[0.05, 0.05, 1]} />
                    <meshStandardMaterial color="#334155" />
                </mesh>
                <mesh position={[0.35, -0.5, -0.35]}>
                    <cylinderGeometry args={[0.05, 0.05, 1]} />
                    <meshStandardMaterial color="#334155" />
                </mesh>
                <mesh position={[-0.35, -0.5, 0.35]}>
                    <cylinderGeometry args={[0.05, 0.05, 1]} />
                    <meshStandardMaterial color="#334155" />
                </mesh>
                <mesh position={[0.35, -0.5, 0.35]}>
                    <cylinderGeometry args={[0.05, 0.05, 1]} />
                    <meshStandardMaterial color="#334155" />
                </mesh>
            </group>

            {/* Teacher's Desk (Front) */}
            <group position={[0, 0.5, 1.5]}>
                 <mesh castShadow receiveShadow>
                     <boxGeometry args={[3, 1, 1.2]} />
                     <meshStandardMaterial color="#9a3412" />
                 </mesh>
                 {/* Desktop */}
                 <mesh position={[0, 0.55, 0]}>
                     <boxGeometry args={[3.2, 0.1, 1.4]} />
                     <meshStandardMaterial color="#7c2d12" />
                 </mesh>
                 
                 {/* Hologram Projector Base */}
                 <mesh position={[1.2, 0.62, 0.3]}>
                     <cylinderGeometry args={[0.3, 0.35, 0.05]} />
                     <meshStandardMaterial color="#1f2937" metalness={0.8} />
                 </mesh>
                 <mesh position={[1.2, 0.65, 0.3]}>
                     <cylinderGeometry args={[0.25, 0.25, 0.05]} />
                     <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.5} />
                 </mesh>
            </group>
        </group>
    )
}

const TutorScene: React.FC<TutorSceneProps> = ({ isSpeaking, isThinking, isListening, visualization }) => {
  return (
    <div className="w-full h-full rounded-xl overflow-hidden relative shadow-inner bg-gray-100">
        <div className="absolute top-4 left-4 z-10 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-semibold text-indigo-900 shadow-sm border border-indigo-100">
            CLASSROOM 101
        </div>
      <Canvas camera={{ position: [0, 1.2, 3.8], fov: 50 }} shadows>
        <color attach="background" args={['#e5e7eb']} />
        
        <ambientLight intensity={0.6} color="#fff7ed" />
        <spotLight position={[5, 6, 5]} angle={0.3} penumbra={0.5} intensity={1.2} castShadow shadow-bias={-0.0001} />
        <pointLight position={[-4, 3, 2]} intensity={0.4} color="#ffd4a3" />

        <Classroom />
        
        {/* Render Visualization based on Tag */}
        {/* Placed relative to the "Classroom" group origin [0, -1.5, -1] */}
        {/* We want it floating above the projector at World ~[1.2, 0.5, 0.5] */}
        {/* Classroom Origin is -1.5 Y. 0.5 Y is 2.0 units up. */}
        {/* X is 1.2. Z is 0.5. */}
        <group position={[0, -1.5, -1]}> 
            <group position={[1.2, 2.5, 1.8]}>
                {visualization === 'OSCILLATION' && <OscillationVisualizer />}
                {visualization === 'ELECTROSTATICS' && <ElectrostaticsVisualizer />}
                {visualization === 'MOTION' && <MotionVisualizer />}
                {visualization === 'CELL' && <CellVisualizer />}
                {visualization === 'HUMAN_BODY' && <HumanBodyVisualizer />}
                {visualization === 'COMPUTER' && <ComputerVisualizer />}
                {visualization === 'NUCLEAR' && <NuclearVisualizer />}
                {visualization === 'STATES_OF_MATTER' && <StatesOfMatterVisualizer />}
            </group>
        </group>

        {/* Position Avatar sitting on the chair behind the desk */}
        <group position={[0, -0.5, -0.1]}>
            <Avatar 
            isSpeaking={isSpeaking} 
            isThinking={isThinking}
            isListening={isListening}
            />
        </group>
        
        <ContactShadows opacity={0.5} scale={10} blur={2} far={4} color="#000000" />
        <Environment preset="city" />
        
        <OrbitControls 
            enableZoom={false} 
            minPolarAngle={Math.PI / 2.5} 
            maxPolarAngle={Math.PI / 1.8}
            minAzimuthAngle={-Math.PI / 4}
            maxAzimuthAngle={Math.PI / 4}
        />
      </Canvas>
    </div>
  );
};

export default TutorScene;