import { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { speechSynthesis } from '../modules/voice-assistant/core/synthesis';
import { speechRecognition } from '../modules/voice-assistant/core/recognition';
import { wakeWord } from '../modules/voice-assistant/core/wakeup';
import { commandExecutor } from '../modules/voice-assistant/core/executor';
import type { RecognitionResult, WakeWordEvent, CommandResult } from '../modules/voice-assistant/types';

export type AnimationState = 'idle' | 'dance' | 'arise' | 'think' | 'walk' | 'run' | 'listen' | 'speak';

export interface DigitalHumanProps {
  size?: number;
  onClick?: () => void;
  initialState?: AnimationState;
  onStateChange?: (state: AnimationState) => void;
  enableVoiceAssistant?: boolean; // 是否启用语音助手
  autoStartVoiceAssistant?: boolean; // 是否自动启动语音助手
}

export default function DigitalHuman({ size = 200, onClick, initialState = 'dance', onStateChange, enableVoiceAssistant = true, autoStartVoiceAssistant = true }: DigitalHumanProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const modelRef = useRef<THREE.Group | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const animationIdRef = useRef<number | null>(null);
  const animationFinishedCallbackRef = useRef<(() => void) | null>(null);
  const currentStateRef = useRef<AnimationState>(initialState);

  const [currentAnimationIndex, setCurrentAnimationIndex] = useState(0);
  const [animationState, setAnimationState] = useState<AnimationState>(initialState);

  const danceAnimations = [
    'Meshy_AI_小果_biped_Animation_All_Night_Dance_withSkin.glb',
    'Meshy_AI_小果_biped_Animation_Boom_Dance_withSkin.glb',
    'Meshy_AI_小果_biped_Animation_You_Groove_withSkin.glb',
  ];

  const animationMap: Record<AnimationState, string[]> = {
    idle: ['Meshy_AI_小果_biped_Animation_Idle_withSkin.glb'],
    think: ['Meshy_AI_小果_biped_Animation_Idle_withSkin.glb'],
    listen: ['Meshy_AI_小果_biped_Animation_Idle_withSkin.glb'],
    speak: ['Meshy_AI_小果_biped_Animation_Idle_withSkin.glb'],
    dance: danceAnimations,
    arise: ['Meshy_AI_小果_biped_Animation_Arise_withSkin.glb'],
    walk: ['Meshy_AI_小果_biped_Animation_Walking_withSkin.glb'],
    run: ['Meshy_AI_小果_biped_Animation_Running_withSkin.glb'],
  };

  const getAnimationsForState = (state: AnimationState): string[] => {
    return animationMap[state] || animationMap.idle;
  };

  const getCurrentAnimationFile = (state: AnimationState, index: number): string => {
    const animations = getAnimationsForState(state);
    return animations[index % animations.length];
  };

  const changeAnimationState = useCallback((newState: AnimationState) => {
    if (newState === currentStateRef.current) return;

    console.log(`数字人状态切换: ${currentStateRef.current} -> ${newState}`);
    currentStateRef.current = newState;
    setAnimationState(newState);
    setCurrentAnimationIndex(0);
    onStateChange?.(newState);
  }, [onStateChange]);

  useEffect(() => {
    window.setDigitalHumanState = changeAnimationState;
    window.getDigitalHumanState = () => currentStateRef.current;

    // 🔧 修复：完全禁用自动启动语音助手，避免死循环
    // 用户可以通过点击数字人手动启动
    console.log('[DigitalHuman] 已初始化，语音助手已禁用');

    return () => {
      window.setDigitalHumanState = undefined;
      window.getDigitalHumanState = undefined;
      // 清理语音助手
      stopVoiceAssistant();
    };
  }, [changeAnimationState]);

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
    camera.position.set(3, 2, 4);
    camera.lookAt(0, 1, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(size, size);
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.target.set(0, 1, 0);
    controlsRef.current = controls;

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xffffff, 1);
    mainLight.position.set(5, 10, 3);
    mainLight.castShadow = true;
    scene.add(mainLight);

    const loadAnimation = (filePath: string, loop = true) => {
      const loader = new GLTFLoader();
      loader.load(
        `/models/xiaoguo/${filePath}`,
        (gltf) => {
          if (modelRef.current && sceneRef.current) {
            sceneRef.current.remove(modelRef.current);
          }

          if (mixerRef.current && animationFinishedCallbackRef.current) {
            mixerRef.current.stopAllAction();
            mixerRef.current.removeEventListener('finished', animationFinishedCallbackRef.current);
          }

          const model = gltf.scene;
          modelRef.current = model;

          model.scale.set(0.8, 0.8, 0.8);
          model.position.set(0, -0.3, 0);
          model.traverse((child) => {
            if (child.isMesh) {
              child.castShadow = true;
            }
          });

          if (sceneRef.current) {
            sceneRef.current.add(model);
          }

          if (gltf.animations && gltf.animations.length > 0) {
            const newMixer = new THREE.AnimationMixer(model);
            mixerRef.current = newMixer;

            const action = newMixer.clipAction(gltf.animations[0]);
            action.reset().play();

            action.clampWhenFinished = true;

            const finishedCallback = () => {
              const state = currentStateRef.current;
              const animations = getAnimationsForState(state);

              if (loop && animations.length > 1) {
                setCurrentAnimationIndex(prev => (prev + 1) % animations.length);
              } else if (!loop) {
                if (state === 'arise') {
                  changeAnimationState('think');
                }
              }
            };
            animationFinishedCallbackRef.current = finishedCallback;
            newMixer.addEventListener('finished', finishedCallback);
          }
        },
        undefined,
        (error) => {
          console.error('动画加载失败:', error);
        }
      );
    };

    loadAnimation(getCurrentAnimationFile(initialState, 0));

    let previousTime = 0;

    const animate = (currentTime: number) => {
      animationIdRef.current = requestAnimationFrame(animate);

      const delta = (currentTime - previousTime) / 1000;
      previousTime = currentTime;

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

    return () => {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
      if (mixerRef.current && animationFinishedCallbackRef.current) {
        mixerRef.current.stopAllAction();
        mixerRef.current.removeEventListener('finished', animationFinishedCallbackRef.current);
      }
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  useEffect(() => {
    const loadAnimation = (filePath: string) => {
      if (!sceneRef.current) return;

      const loader = new GLTFLoader();
      loader.load(
        `/models/xiaoguo/${filePath}`,
        (gltf) => {
          if (modelRef.current && sceneRef.current) {
            sceneRef.current.remove(modelRef.current);
          }

          if (mixerRef.current && animationFinishedCallbackRef.current) {
            mixerRef.current.stopAllAction();
            mixerRef.current.removeEventListener('finished', animationFinishedCallbackRef.current);
          }

          const model = gltf.scene;
          modelRef.current = model;

          model.scale.set(0.8, 0.8, 0.8);
          model.position.set(0, -0.3, 0);
          model.traverse((child) => {
            if (child.isMesh) {
              child.castShadow = true;
            }
          });

          if (sceneRef.current) {
            sceneRef.current.add(model);
          }

          if (gltf.animations && gltf.animations.length > 0) {
            const newMixer = new THREE.AnimationMixer(model);
            mixerRef.current = newMixer;

            const action = newMixer.clipAction(gltf.animations[0]);
            action.reset().play();

            action.clampWhenFinished = true;

            const shouldLoop = animationState !== 'arise' && animationState !== 'think' && animationState !== 'walk' && animationState !== 'run';

            const finishedCallback = () => {
              const state = currentStateRef.current;
              const animations = getAnimationsForState(state);

              if (shouldLoop && animations.length > 1) {
                setCurrentAnimationIndex(prev => (prev + 1) % animations.length);
              } else if (!shouldLoop) {
                if (state === 'arise') {
                  changeAnimationState('think');
                }
              }
            };
            animationFinishedCallbackRef.current = finishedCallback;
            newMixer.addEventListener('finished', finishedCallback);
          }
        },
        undefined,
        (error) => {
          console.error('动画加载失败:', error);
        }
      );
    };

    const animations = getAnimationsForState(animationState);
    const fileName = animations[currentAnimationIndex % animations.length];
    loadAnimation(fileName);
  }, [currentAnimationIndex, animationState, changeAnimationState]);

  const [position, setPosition] = useState({
    x: window.innerWidth - 180,
    y: window.innerHeight - 200
  });
  const [isDragging, setIsDragging] = useState(false);
  const [isClick, setIsClick] = useState(true);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  
  // 语音助手状态
  const [voiceAssistantActive, setVoiceAssistantActive] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setIsClick(true);
    setDragStart({
      x: e.clientX - position.x,
      y: e.clientY - position.y
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      const moveDistance = Math.sqrt(
        Math.pow(e.clientX - (dragStart.x + position.x), 2) +
        Math.pow(e.clientY - (dragStart.y + position.y), 2)
      );

      if (moveDistance > 5) {
        setIsClick(false);
      }

      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  const handleClick = (e: React.MouseEvent) => {
    if (isClick && onClick) {
      onClick();
    }
  };

  // 语音助手方法
  const startVoiceAssistant = () => {
    if (!enableVoiceAssistant) return;

    const success = wakeWord.start({
      onWakeUp: handleWakeUp,
      onTimeout: handleTimeout,
      onError: handleError,
    });

    if (success) {
      setVoiceAssistantActive(true);
      console.log('🎤 语音助手已启动，随时说"嘿小果"唤醒我');
    } else {
      console.error('启动失败，浏览器可能不支持语音识别');
    }
  };

  const stopVoiceAssistant = () => {
    wakeWord.stop();
    speechRecognition.stop();
    speechSynthesis.stop();
    setVoiceAssistantActive(false);
    setIsListening(false);
    setTranscript('');
  };

  const handleWakeUp = (event: WakeWordEvent) => {
    console.log('[DigitalHuman] 🎯 唤醒成功:', event.keyword);
    changeAnimationState('arise');
    
    // 先停止唤醒词检测，避免麦克风冲突
    wakeWord.stop();
    
    // 播放唤醒提示音
    speak('我在，请说');
    
    // 开始监听指令
    setIsListening(true);
    startListening();
  };

  const handleTimeout = () => {
    console.log('[DigitalHuman] ⏰ 超时，返回待机模式');
    changeAnimationState('idle');
    returnToStandby();
  };

  const returnToStandby = () => {
    console.log('[DigitalHuman] 🔄 返回待机模式');
    changeAnimationState('idle');
    setIsListening(false);
    setTranscript('');
    
    // 重新启动唤醒词检测
    if (enableVoiceAssistant && voiceAssistantActive) {
      setTimeout(() => {
        wakeWord.start({
          onWakeUp: handleWakeUp,
          onTimeout: handleTimeout,
          onError: handleError,
        });
      }, 500);
    }
  };

  const handleError = (error: Error) => {
    console.error('[DigitalHuman] 语音助手错误:', error);
    changeAnimationState('idle');
  };

  const startListening = () => {
    changeAnimationState('listen');
    speechRecognition.start({
      onResult: handleRecognitionResult,
      onError: handleError,
      onEnd: () => {
        if (isListening) {
          console.log('[DigitalHuman] 📝 监听结束');
        }
      },
    });
  };

  const handleRecognitionResult = async (result: RecognitionResult) => {
    console.log('[DigitalHuman] 识别:', result.text);
    setTranscript(result.text);

    if (result.isFinal && result.text.trim()) {
      changeAnimationState('think');
      
      try {
        const command = await commandExecutor.parse(result.text);
        
        if (!commandExecutor.validate(command)) {
          await speak('抱歉，我没有理解您的指令');
          changeAnimationState('idle');
          returnToStandby();
          return;
        }

        await executeCommand(command);
      } catch (error) {
        console.error('[DigitalHuman] 处理失败:', error);
        await speak('抱歉，处理指令时出错了');
        changeAnimationState('idle');
        returnToStandby();
      }
    }
  };

  const executeCommand = async (command: any) => {
    try {
      changeAnimationState('think');
      const result: CommandResult = await commandExecutor.execute(command);
      
      if (result.success) {
        await speak(result.message);
        changeAnimationState('dance');
        returnToStandby();
      } else {
        await speak('操作失败，' + result.message);
        changeAnimationState('idle');
        returnToStandby();
      }
    } catch (error) {
      console.error('[DigitalHuman] 执行失败:', error);
      await speak('执行失败');
      changeAnimationState('idle');
      returnToStandby();
    }
  };

  const speak = async (text: string) => {
    if (!text) return;
    
    setIsSpeaking(true);
    changeAnimationState('speak');
    try {
      await speechSynthesis.speak(text, {
        onStart: () => {
          changeAnimationState('speak');
        },
        onEnd: () => {
          setIsSpeaking(false);
          changeAnimationState('idle');
        },
      });
      console.log('[DigitalHuman] 🔊 播报完成:', text);
    } catch (error) {
      console.error('[DigitalHuman] 播报失败:', error);
      setIsSpeaking(false);
      changeAnimationState('idle');
    }
  };

  return (
    <div
      ref={containerRef}
      style={{
        width: size,
        height: size,
        position: 'fixed',
        left: `${position.x}px`,
        top: `${position.y}px`,
        zIndex: 1000,
        overflow: 'visible',
        // 容器本身不响应事件，避免透明区域误触
        pointerEvents: 'none',
        filter: isDragging ? 'drop-shadow(0 12px 32px rgba(102,126,234,0.5))' : 'drop-shadow(0 8px 24px rgba(102,126,234,0.3))',
        transition: isDragging ? 'none' : 'filter 0.3s ease',
      }}
    >
      {/* 外圈光晕 - 根据状态变色 */}
      <div style={{
        position: 'absolute',
        inset: -8,
        borderRadius: '50%',
        background: isListening
          ? 'radial-gradient(circle, rgba(82,196,26,0.3) 0%, transparent 70%)'
          : isSpeaking
          ? 'radial-gradient(circle, rgba(102,126,234,0.3) 0%, transparent 70%)'
          : 'radial-gradient(circle, rgba(102,126,234,0.15) 0%, transparent 70%)',
        animation: (isListening || isSpeaking) ? 'breathe 2s ease-in-out infinite' : 'none',
        pointerEvents: 'none',
        zIndex: -1,
      }} />

      {/* 精确点击热区：只覆盖模型实际显示的圆形区域 */}
      <div
        style={{
          position: 'absolute',
          // 模型在 canvas 中大约居中偏下，取中心 60% 区域作为热区
          left: '20%',
          top: '10%',
          width: '60%',
          height: '75%',
          borderRadius: '50%',
          cursor: isDragging ? 'grabbing' : (onClick ? 'pointer' : 'default'),
          pointerEvents: 'auto',
          zIndex: 2,
        }}
        onClick={handleClick}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
      />

      {/* 语音助手状态指示器 - 升级版 */}
      {enableVoiceAssistant && (
        <div style={{
          position: 'absolute',
          bottom: -36,
          left: '50%',
          transform: 'translateX(-50%)',
          whiteSpace: 'nowrap',
          padding: '4px 12px',
          borderRadius: 20,
          backgroundColor: isListening
            ? 'rgba(82,196,26,0.9)'
            : isSpeaking
            ? 'rgba(102,126,234,0.9)'
            : 'rgba(0,0,0,0.6)',
          color: 'white',
          fontSize: 11,
          fontWeight: 500,
          backdropFilter: 'blur(8px)',
          boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
          zIndex: 10,
          display: 'flex',
          alignItems: 'center',
          gap: 5,
          transition: 'all 0.3s ease',
          pointerEvents: 'none',
        }}>
          {isListening && (
            <>
              <div style={{
                width: 7, height: 7, borderRadius: '50%',
                backgroundColor: 'white',
                animation: 'pulse 1s ease-in-out infinite',
              }} />
              <span>正在聆听</span>
              {transcript && <span style={{ opacity: 0.85, maxWidth: 80, overflow: 'hidden', textOverflow: 'ellipsis' }}>{transcript}</span>}
            </>
          )}
          {isSpeaking && !isListening && (
            <>
              <div style={{
                width: 7, height: 7, borderRadius: '50%',
                backgroundColor: 'white',
                animation: 'pulse 0.8s ease-in-out infinite',
              }} />
              <span>正在回答</span>
            </>
          )}
          {voiceAssistantActive && !isListening && !isSpeaking && (
            <>
              <div style={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: '#ffd666' }} />
              <span>说"小果"唤醒</span>
            </>
          )}
        </div>
      )}

      {/* 语音助手开关按钮 */}
      {enableVoiceAssistant && (
        <div style={{
          position: 'absolute',
          top: -4,
          right: -4,
          zIndex: 10,
          pointerEvents: 'auto',
        }}>
          <button
            style={{
              width: 28, height: 28, borderRadius: '50%',
              border: '2px solid rgba(255,255,255,0.8)',
              backgroundColor: voiceAssistantActive ? '#667eea' : '#94a3b8',
              color: 'white',
              cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 13,
              boxShadow: voiceAssistantActive
                ? '0 4px 12px rgba(102,126,234,0.5)'
                : '0 2px 8px rgba(0,0,0,0.2)',
              transition: 'all 0.3s ease',
            }}
            onClick={(e) => {
              e.stopPropagation();
              if (voiceAssistantActive) {
                stopVoiceAssistant();
              } else {
                startVoiceAssistant();
              }
            }}
            title={voiceAssistantActive ? '关闭语音助手' : '开启语音助手'}
          >
            {voiceAssistantActive ? '🔊' : '🔇'}
          </button>
        </div>
      )}

      {/* 动画样式 */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(1.3); }
        }
        @keyframes breathe {
          0%, 100% { transform: scale(0.95); opacity: 0.7; }
          50% { transform: scale(1.05); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

declare global {
  interface Window {
    setDigitalHumanState?: (state: AnimationState) => void;
    getDigitalHumanState?: () => AnimationState;
  }
}
