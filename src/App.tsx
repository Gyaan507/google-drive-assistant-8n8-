import React, { useState, useEffect } from 'react';
import { MessageHandler } from './components/MessageHandler';
import { DriveManager } from './components/DriveManager';
import { AuditLog } from './components/AuditLog';
import { ConfigPanel } from './components/ConfigPanel';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, HardDrive, FileText, Settings } from 'lucide-react';

interface AuditEntry {
  id: string;
  timestamp: string;
  phoneNumber: string;
  command: string;
  action: string;
  result: string;
  status: 'success' | 'error' | 'warning';
}

function App() {
  const [auditLog, setAuditLog] = useState<AuditEntry[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [stats, setStats] = useState({
    totalCommands: 0,
    successfulActions: 0,
    errors: 0
  });

  const addAuditEntry = (entry: Omit<AuditEntry, 'id' | 'timestamp'>) => {
    const newEntry: AuditEntry = {
      ...entry,
      id: Date.now().toString(),
      timestamp: new Date().toISOString()
    };
    
    setAuditLog(prev => [newEntry, ...prev.slice(0, 99)]); // Keep last 100 entries
    
    setStats(prev => ({
      totalCommands: prev.totalCommands + 1,
      successfulActions: entry.status === 'success' ? prev.successfulActions + 1 : prev.successfulActions,
      errors: entry.status === 'error' ? prev.errors + 1 : prev.errors
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            WhatsApp Drive Automation
          </h1>
          <p className="text-gray-600 mb-4">
            Manage Google Drive files through WhatsApp commands
          </p>
          
          <div className="flex gap-4">
            <Badge variant={isConnected ? "default" : "secondary"} className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-gray-400'}`} />
              {isConnected ? 'Connected' : 'Disconnected'}
            </Badge>
            <Badge variant="outline">Commands: {stats.totalCommands}</Badge>
            <Badge variant="outline">Success: {stats.successfulActions}</Badge>
            <Badge variant="outline">Errors: {stats.errors}</Badge>
          </div>
        </header>

        <Tabs defaultValue="messages" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="messages" className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              Messages
            </TabsTrigger>
            <TabsTrigger value="drive" className="flex items-center gap-2">
              <HardDrive className="w-4 h-4" />
              Drive Manager
            </TabsTrigger>
            <TabsTrigger value="audit" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Audit Log
            </TabsTrigger>
            <TabsTrigger value="config" className="flex items-center gap-2">
              <Settings className="w-4 h-4" />
              Configuration
            </TabsTrigger>
          </TabsList>

          <TabsContent value="messages">
            <MessageHandler 
              onAuditEntry={addAuditEntry}
              onConnectionChange={setIsConnected}
            />
          </TabsContent>

          <TabsContent value="drive">
            <DriveManager onAuditEntry={addAuditEntry} />
          </TabsContent>

          <TabsContent value="audit">
            <AuditLog entries={auditLog} />
          </TabsContent>

          <TabsContent value="config">
            <ConfigPanel />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export default App;
