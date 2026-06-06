import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

export default function ThreePage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentAnimation, setCurrentAnimation] = useState('Idle');
  
  // 使用 ref 存储动态变量，避免闭包问题
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const modelRef = useRef<THREE.Group | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const animationIdRef = useRef<number | null>(null);

  const animations = [
    { name: '待机', file: 'Meshy_AI_小果_biped_Animation_Idle_withSkin.glb', key: 'Idle' },
    { name: '走路', file: 'Meshy_AI_小果_biped_Animation_Walking_withSkin.glb', key: 'Walking' },
    { name: '跑步', file: 'Meshy_AI_小果_biped_Animation_Running_withSkin.glb', key: 'Running' },
    { name: '休闲走路', file: 'Meshy_AI_小果_biped_Animation_Casual_Walk_withSkin.glb', key: 'CasualWalk' },
    { name: '跳舞', file: 'Meshy_AI_小果_biped_Animation_All_Night_Dance_withSkin.glb', key: 'Dance' },
    { name: '爆炸舞', file: 'Meshy_AI_小果_biped_Animation_Boom_Dance_withSkin.glb', key: 'BoomDance' },
    { name: '律动', file: 'Meshy_AI_小果_biped_Animation_You_Groove_withSkin.glb', key: 'YouGroove' },
    { name: '起身', file: 'Meshy_AI_小果_biped_Animation_Arise_withSkin.glb', key: 'Arise' },
    { name: '女人走路', file: 'Meshy_AI_小果_biped_Animation_Walking_Woman_withSkin.glb', key: 'WalkingWoman' },
  ];

  // 初始化场景
  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;

    // 场景
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a2e);
    sceneRef.current = scene;

    // 相机
    const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.set(3, 2, 4);
    camera.lookAt(0, 1, 0);

    // 渲染器
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setClearColor(0x1a1a2e);
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 控制器
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.target.set(0, 1, 0);
    controlsRef.current = controls;

    // 辅助元素
    const gridHelper = new THREE.GridHelper(10, 20, 0x444444, 0x888888);
    scene.add(gridHelper);

    // 简单的地面阴影接收器
    const planeGeometry = new THREE.PlaneGeometry(8, 8);
    const planeMaterial = new THREE.ShadowMaterial({ opacity: 0.5, color: 0x000000, transparent: true });
    const shadowPlane = new THREE.Mesh(planeGeometry, planeMaterial);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.5;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    // 光源
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xffffff, 1);
    mainLight.position.set(5, 10, 3);
    mainLight.castShadow = true;
    scene.add(mainLight);

    const fillLight = new THREE.PointLight(0xffffff, 0.3);
    fillLight.position.set(2, 3, 4);
    scene.add(fillLight);

    const backLight = new THREE.PointLight(0x88aaff, 0.2);
    backLight.position.set(-2, 2, -3);
    scene.add(backLight);

    // 默认加载待机动画
    loadAnimation('Meshy_AI_小果_biped_Animation_Idle_withSkin.glb', '待机');

    // 时间跟踪
    let previousTime = 0;
    
    // 动画循环
    const animate = (currentTime: number) => {
      animationIdRef.current = requestAnimationFrame(animate);
      
      // 计算实际时间差
      const delta = (currentTime - previousTime) / 1000; // 转换为秒
      previousTime = currentTime;
      
      // 🔥 关键修复：使用实际时间差更新动画
      if (mixerRef.current) {
        mixerRef.current.update(delta);
      }
      
      if (controlsRef.current) {
        controlsRef.current.update();
      }
      
      if (rendererRef.current && sceneRef.current && camera) {
        rendererRef.current.render(sceneRef.current, camera);
      }
    };
    animate(performance.now());

    // 窗口适配
    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
      if (mixerRef.current) {
        mixerRef.current.stopAllAction();
      }
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // 加载动画函数
  const loadAnimation = (filePath: string, animKey: string) => {
    const loader = new GLTFLoader();
    loader.load(
      `/models/xiaoguo/${filePath}`,
      (gltf) => {
        console.log(`🎬 加载动画: ${animKey}`);

        // 移除旧模型
        if (modelRef.current && sceneRef.current) {
          sceneRef.current.remove(modelRef.current);
        }
        
        // 停止旧动画
        if (mixerRef.current) {
          mixerRef.current.stopAllAction();
        }

        const model = gltf.scene;
        modelRef.current = model;

        // 调整模型
        model.scale.set(0.8, 0.8, 0.8);
        model.position.set(0, -0.3, 0);
        model.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
          }
        });

        // 添加到场景
        if (sceneRef.current) {
          sceneRef.current.add(model);
        }

        // 🔥 关键：创建新的动画混合器并播放动画
        if (gltf.animations && gltf.animations.length > 0) {
          const newMixer = new THREE.AnimationMixer(model);
          mixerRef.current = newMixer;
          
          const action = newMixer.clipAction(gltf.animations[0]);
          action.reset().play();
          
          console.log(`🎬 播放动画: ${animKey}, 时长: ${gltf.animations[0].duration}s`);
        } else {
          console.warn(`⚠️ ${animKey} 没有动画数据`);
        }
      },
      (xhr) => {
        console.log(`加载 ${animKey}: ${(xhr.loaded / xhr.total * 100).toFixed(2)}%`);
      },
      (error) => {
        console.error(`❌ 加载 ${animKey} 失败:`, error);
      }
    );
  };

  // 切换动画
  const handleAnimationChange = (file: string, key: string) => {
    setCurrentAnimation(key);
    loadAnimation(file, key);
  };

  return (
    <div style={{ width: '100%', height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* 动画控制栏 */}
      <div style={{ padding: '16px', background: '#1a1a2e', color: 'white', borderBottom: '1px solid #333' }}>
        <h2 style={{ margin: 0, marginBottom: '16px' }}>3D 动画控制</h2>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          {animations.map((anim) => (
            <button
              key={anim.key}
              onClick={() => handleAnimationChange(anim.file, anim.key)}
              style={{
                padding: '8px 16px',
                background: currentAnimation === anim.key ? '#1890ff' : '#333',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                transition: 'background 0.3s'
              }}
            >
              {anim.name}
            </button>
          ))}
        </div>
      </div>

      {/* 3D 场景 */}
      <div
        ref={containerRef}
        style={{
          flex: 1,
          width: '100%',
          border: '2px solid #1890ff',
          borderRadius: '8px',
          overflow: 'hidden',
          margin: '16px'
        }}
      />
    </div>
  );
}