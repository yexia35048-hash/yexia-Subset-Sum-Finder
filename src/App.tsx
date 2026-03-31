/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Calculator, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function App() {
  const [numbersInput, setNumbersInput] = useState('10, 1, 2, 7, 6, 1, 5');
  const [targetInput, setTargetInput] = useState('8');
  const [results, setResults] = useState<number[][] | null>(null);
  const [error, setError] = useState('');
  const [isCalculating, setIsCalculating] = useState(false);

  const calculate = () => {
    setError('');
    setResults(null);
    setIsCalculating(true);

    // Use setTimeout to allow UI to update before heavy calculation
    setTimeout(() => {
      try {
        const nums = numbersInput
          .split(/[,，\s]+/) // Split by comma (en/zh) or whitespace
          .map((n) => parseFloat(n.trim()))
          .filter((n) => !isNaN(n));
        
        const target = parseFloat(targetInput);

        if (isNaN(target)) {
          setError('请输入有效的目标和 (Target Sum)。');
          setIsCalculating(false);
          return;
        }

        if (nums.length === 0) {
          setError('请输入有效的数字列表。');
          setIsCalculating(false);
          return;
        }

        if (nums.length > 25) {
          setError('为了防止浏览器卡顿，最多支持输入 25 个数字。');
          setIsCalculating(false);
          return;
        }

        const result: number[][] = [];
        const sortedNums = [...nums].sort((a, b) => a - b);

        function backtrack(start: number, currentSubset: number[], currentSum: number) {
          // If we found a match, add it to results
          if (Math.abs(currentSum - target) < 0.000001) { // Handle floating point precision
            result.push([...currentSubset]);
          }

          for (let i = start; i < sortedNums.length; i++) {
            // Skip duplicates to avoid duplicate combinations
            if (i > start && sortedNums[i] === sortedNums[i - 1]) continue;
            
            // Optimization: if all remaining numbers are positive and we exceeded target, break
            // (Only works if we are sure there are no negative numbers left)
            if (sortedNums[i] >= 0 && currentSum + sortedNums[i] > target && sortedNums[sortedNums.length - 1] >= 0) {
               // We can't break if there are negative numbers, but if sorted, and current is >=0, 
               // all subsequent are >=0. So if currentSum + sortedNums[i] > target, we can break.
               break;
            }

            currentSubset.push(sortedNums[i]);
            backtrack(i + 1, currentSubset, currentSum + sortedNums[i]);
            currentSubset.pop();
          }
        }

        backtrack(0, [], 0);
        setResults(result);
      } catch (err) {
        setError('计算过程中发生错误，请检查输入格式。');
      } finally {
        setIsCalculating(false);
      }
    }, 50);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 font-sans text-gray-900">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-3 bg-blue-600 rounded-full mb-4">
            <Calculator className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            数字组合求和工具
          </h1>
          <p className="mt-3 text-lg text-gray-500">
            在给定的数字列表中，找出所有和等于目标值的组合（每个数字只能使用一次）。
          </p>
        </div>

        <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">
          <div className="p-6 sm:p-8">
            <div className="space-y-6">
              <div>
                <label htmlFor="numbers" className="block text-sm font-medium text-gray-700 mb-2">
                  数字列表 (用逗号或空格分隔)
                </label>
                <textarea
                  id="numbers"
                  rows={3}
                  className="block w-full rounded-xl border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-base p-4 border bg-gray-50"
                  placeholder="例如: 10, 1, 2, 7, 6, 1, 5"
                  value={numbersInput}
                  onChange={(e) => setNumbersInput(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="target" className="block text-sm font-medium text-gray-700 mb-2">
                  目标和 (Target Sum)
                </label>
                <input
                  type="number"
                  id="target"
                  className="block w-full rounded-xl border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-base p-4 border bg-gray-50"
                  placeholder="例如: 8"
                  value={targetInput}
                  onChange={(e) => setTargetInput(e.target.value)}
                />
              </div>

              {error && (
                <div className="rounded-xl bg-red-50 p-4 flex items-start">
                  <AlertCircle className="h-5 w-5 text-red-400 mt-0.5 mr-3 flex-shrink-0" />
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              )}

              <button
                onClick={calculate}
                disabled={isCalculating}
                className={`w-full flex justify-center py-4 px-4 border border-transparent rounded-xl shadow-sm text-base font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors ${
                  isCalculating ? 'opacity-75 cursor-not-allowed' : ''
                }`}
              >
                {isCalculating ? '计算中...' : '开始筛选组合'}
              </button>
            </div>
          </div>

          {results !== null && (
            <div className="border-t border-gray-100 bg-gray-50 p-6 sm:p-8">
              <div className="flex items-center mb-6">
                <CheckCircle2 className="h-6 w-6 text-green-500 mr-2" />
                <h2 className="text-xl font-semibold text-gray-900">
                  计算结果
                </h2>
                <span className="ml-auto inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                  共找到 {results.length} 种组合
                </span>
              </div>

              {results.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {results.map((subset, index) => (
                    <div
                      key={index}
                      className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm flex items-center justify-between"
                    >
                      <div className="flex flex-wrap gap-2">
                        {subset.map((num, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center px-2.5 py-0.5 rounded-md text-sm font-medium bg-blue-50 text-blue-700 border border-blue-100"
                          >
                            {num}
                          </span>
                        ))}
                      </div>
                      <div className="text-gray-400 font-medium ml-4">
                        = {targetInput}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500 bg-white rounded-xl border border-gray-200">
                  没有找到任何数字之和等于 {targetInput} 的组合。
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
