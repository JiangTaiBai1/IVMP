import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader';
import { OrbitControls } from 'three/addons/controls/OrbitControls';

export default function ThreeTest() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;

    // 1. 场景
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a2e);

    // 2. 相机 - 拉远一点
    const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.set(2, 1.5, 3);
    camera.lookAt(0, 0.5, 0);

    // 3. 渲染器
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setClearColor(0x1a1a2e);
    container.appendChild(renderer.domElement);

    // 4. 控制器
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 2;
    controls.enableZoom = true;
    controls.target.set(0, 0.5, 0);

    // 5. 辅助元素（帮助调试）
    const gridHelper = new THREE.GridHelper(3, 20, 0x888888, 0x444444);
    scene.add(gridHelper);

    const axesHelper = new THREE.AxesHelper(1.5);
    scene.add(axesHelper);

    // 6. 光源
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xffffff, 1.2);
    mainLight.position.set(3, 5, 2);
    scene.add(mainLight);

    const fillLight = new THREE.DirectionalLight(0xffffff, 0.5);
    fillLight.position.set(-2, 3, -1);
    scene.add(fillLight);

    const backLight = new THREE.PointLight(0xffffff, 0.4);
    backLight.position.set(0, 1, -2);
    scene.add(backLight);

    // 7. 测试立方体
    const testBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.3, 0.3),
      new THREE.MeshStandardMaterial({ color: 0xff6600 })
    );
    testBox.position.set(0.5, 0.15, 0.5);
    scene.add(testBox);

    // 8. 加载模型
    const loader = new GLTFLoader();
    loader.load(
      '/models/xiaoguo.glb',
      (gltf) => {
        const model = gltf.scene;
        console.log('✅ 模型加载成功！');

        // 手动设置缩放和位置
        model.scale.set(0.8, 0.8, 0.8);
        model.position.set(0, -0.2, 0);

        scene.add(model);
        console.log('✅ 模型已添加，位置:', model.position, '缩放:', model.scale);
      },
      (xhr) => {
        console.log(`加载中：${(xhr.loaded / xhr.total * 100).toFixed(2)}%`);
      },
      (err) => {
        console.error('❌ 模型加载失败：', err);
      }
    );

    // 9. 动画循环
    let animationId: number;
    const animate = () => {
      animationId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // 10. 窗口适配
    const handleResize = () => {
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    // 11. 清理
    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationId);
      controls.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '600px',
        border: '2px solid #1890ff',
        borderRadius: '8px',
        overflow: 'hidden',
      }}
    />
  );
}