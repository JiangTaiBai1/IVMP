/**
 * 滑动窗口实现
 * 用于AMAD漂移检测器存储最近的预测记录
 * 
 * 对应论文：算法1 AMAD中的滑动窗口机制
 */

import { SlidingWindowEntry } from '../type';

export class SlidingWindow {
  private window: SlidingWindowEntry[];
  private maxSize: number;

  constructor(maxSize: number = 50) {
    this.maxSize = maxSize;
    this.window = [];
  }

  /**
   * 添加条目到滑动窗口
   */
  add(entry: SlidingWindowEntry): void {
    this.window.push(entry);
    if (this.window.length > this.maxSize) {
      this.window.shift();
    }
  }

  /**
   * 获取窗口中所有条目
   */
  getAll(): SlidingWindowEntry[] {
    return [...this.window];
  }

  /**
   * 获取窗口大小
   */
  size(): number {
    return this.window.length;
  }

  /**
   * 判断窗口是否已满
   */
  isFull(): boolean {
    return this.window.length >= this.maxSize;
  }

  /**
   * 统计"集成错误且反应器正确"的次数
   * 对应论文算法1中的计数器C
   */
  countEnsembleErrorReactorCorrect(): number {
    return this.window.filter(
      entry => !entry.ensembleCorrect && entry.reactorCorrect
    ).length;
  }

  /**
   * 计算集成准确率
   */
  getEnsembleAccuracy(): number {
    if (this.window.length === 0) return 0;
    const correctCount = this.window.filter(e => e.ensembleCorrect).length;
    return correctCount / this.window.length;
  }

  /**
   * 计算反应器准确率
   */
  getReactorAccuracy(): number {
    if (this.window.length === 0) return 0;
    const correctCount = this.window.filter(e => e.reactorCorrect).length;
    return correctCount / this.window.length;
  }

  /**
   * 清空窗口
   */
  clear(): void {
    this.window = [];
  }

  /**
   * 获取最近N个条目
   */
  getRecent(n: number): SlidingWindowEntry[] {
    return this.window.slice(-n);
  }
}
