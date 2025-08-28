'use client';

import { useEffect, useState } from 'react';

export default function DebugPage() {
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (message: string) => {
    setLogs(prev => [...prev, `${new Date().toISOString()}: ${message}`]);
  };

  useEffect(() => {
    const testAPI = async () => {
      addLog('Starting API test...');
      
      // 检查环境变量
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      addLog(`API URL: ${apiUrl}`);
      
      try {
        // 测试健康检查
        addLog('Testing health endpoint...');
        const healthResponse = await fetch(`${apiUrl}/health`);
        addLog(`Health status: ${healthResponse.status}`);
        const healthData = await healthResponse.json();
        addLog(`Health data: ${JSON.stringify(healthData)}`);
        
        // 测试novels端点
        addLog('Testing novels endpoint...');
        const novelsResponse = await fetch(`${apiUrl}/api/novels/`);
        addLog(`Novels status: ${novelsResponse.status}`);
        const novelsData = await novelsResponse.json();
        addLog(`Novels data: ${JSON.stringify(novelsData)}`);
        
        addLog('✅ All tests passed!');
      } catch (error) {
        addLog(`❌ Error: ${error}`);
        if (error instanceof Error) {
          addLog(`Error message: ${error.message}`);
          addLog(`Error stack: ${error.stack}`);
        }
      }
    };
    
    testAPI();
  }, []);

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">API Debug Page</h1>
      <div className="bg-gray-900 text-green-400 p-4 rounded font-mono text-sm">
        {logs.map((log, index) => (
          <div key={index} className="mb-1">{log}</div>
        ))}
      </div>
      <button 
        onClick={() => window.location.reload()} 
        className="mt-4 px-4 py-2 bg-blue-500 text-white rounded"
      >
        Reload Test
      </button>
    </div>
  );
}