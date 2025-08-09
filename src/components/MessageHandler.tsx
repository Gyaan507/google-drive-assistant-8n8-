import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageSquare, Send, Phone, Clock } from 'lucide-react';
import { DriveService } from '../services/DriveService';
import { AIService } from '../services/AIService';

interface Message {
  id: string;
  phoneNumber: string;
  message: string;
  timestamp: string;
  response?: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
}

interface MessageHandlerProps {
  onAuditEntry: (entry: any) => void;
  onConnectionChange: (connected: boolean) => void;
}

export function MessageHandler({ onAuditEntry, onConnectionChange }: MessageHandlerProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [testMessage, setTestMessage] = useState('');
  const [testPhone, setTestPhone] = useState('+1234567890');
  const [isProcessing, setIsProcessing] = useState(false);

  const driveService = new DriveService();
  const aiService = new AIService();

  useEffect(() => {
    // Simulate webhook connection
    onConnectionChange(true);
    
    // In a real implementation, you would set up webhook listeners here
    // For demo purposes, we'll just show the interface
  }, [onConnectionChange]);

  const parseCommand = (message: string) => {
    const trimmed = message.trim().toUpperCase();
    
    if (trimmed.startsWith('LIST ')) {
      return { action: 'LIST', path: trimmed.substring(5) };
    } else if (trimmed.startsWith('DELETE ')) {
      return { action: 'DELETE', path: trimmed.substring(7) };
    } else if (trimmed.startsWith('MOVE ')) {
      const parts = trimmed.substring(5).split(' ');
      return { action: 'MOVE', source: parts[0], destination: parts[1] };
    } else if (trimmed.startsWith('SUMMARY ')) {
      return { action: 'SUMMARY', path: trimmed.substring(8) };
    }
    
    return { action: 'UNKNOWN', message: trimmed };
  };

  const processMessage = async (message: Message) => {
    setIsProcessing(true);
    
    try {
      const command = parseCommand(message.message);
      let response = '';
      let status: 'success' | 'error' | 'warning' = 'success';

      setMessages(prev => prev.map(m => 
        m.id === message.id ? { ...m, status: 'processing' } : m
      ));

      switch (command.action) {
        case 'LIST':
          try {
            const files = await driveService.listFiles(command.path);
            response = `Files in ${command.path}:\n${files.map(f => `• ${f.name}`).join('\n')}`;
          } catch (error) {
            response = `Error listing files: ${error}`;
            status = 'error';
          }
          break;

        case 'DELETE':
          // Safety check - require confirmation
          if (!message.message.includes('CONFIRM')) {
            response = `⚠️ To delete ${command.path}, reply with: DELETE ${command.path} CONFIRM`;
            status = 'warning';
          } else {
            try {
              await driveService.deleteFile(command.path);
              response = `✅ Successfully deleted: ${command.path}`;
            } catch (error) {
              response = `❌ Error deleting file: ${error}`;
              status = 'error';
            }
          }
          break;

        case 'MOVE':
          try {
            await driveService.moveFile(command.source, command.destination);
            response = `✅ Moved ${command.source} to ${command.destination}`;
          } catch (error) {
            response = `❌ Error moving file: ${error}`;
            status = 'error';
          }
          break;

        case 'SUMMARY':
          try {
            const files = await driveService.getFilesContent(command.path);
            const summaries = await Promise.all(
              files.map(async (file) => {
                const summary = await aiService.summarizeContent(file.content);
                return `📄 ${file.name}: ${summary}`;
              })
            );
            response = `Summary of ${command.path}:\n${summaries.join('\n\n')}`;
          } catch (error) {
            response = `❌ Error generating summary: ${error}`;
            status = 'error';
          }
          break;

        default:
          response = `❓ Unknown command. Available commands:\n• LIST /folder\n• DELETE /file CONFIRM\n• MOVE /source /destination\n• SUMMARY /folder`;
          status = 'warning';
      }

      setMessages(prev => prev.map(m => 
        m.id === message.id ? { ...m, response, status: 'completed' } : m
      ));

      onAuditEntry({
        phoneNumber: message.phoneNumber,
        command: message.message,
        action: command.action,
        result: response,
        status
      });

    } catch (error) {
      const errorResponse = `❌ System error: ${error}`;
      setMessages(prev => prev.map(m => 
        m.id === message.id ? { ...m, response: errorResponse, status: 'error' } : m
      ));

      onAuditEntry({
        phoneNumber: message.phoneNumber,
        command: message.message,
        action: 'ERROR',
        result: errorResponse,
        status: 'error'
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleTestMessage = () => {
    if (!testMessage.trim()) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      phoneNumber: testPhone,
      message: testMessage,
      timestamp: new Date().toISOString(),
      status: 'pending'
    };

    setMessages(prev => [newMessage, ...prev]);
    setTestMessage('');
    
    // Process the message
    processMessage(newMessage);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            Test Message Interface
          </CardTitle>
          <CardDescription>
            Simulate WhatsApp messages for testing
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Phone Number</label>
            <Input
              value={testPhone}
              onChange={(e) => setTestPhone(e.target.value)}
              placeholder="+1234567890"
            />
          </div>
          
          <div>
            <label className="text-sm font-medium mb-2 block">Message</label>
            <div className="flex gap-2">
              <Input
                value={testMessage}
                onChange={(e) => setTestMessage(e.target.value)}
                placeholder="LIST /ProjectX"
                onKeyPress={(e) => e.key === 'Enter' && handleTestMessage()}
              />
              <Button 
                onClick={handleTestMessage}
                disabled={isProcessing || !testMessage.trim()}
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div className="text-sm text-gray-600">
            <p className="font-medium mb-2">Available Commands:</p>
            <ul className="space-y-1">
              <li>• <code>LIST /folder</code> - List files in folder</li>
              <li>• <code>DELETE /file CONFIRM</code> - Delete file (requires CONFIRM)</li>
              <li>• <code>MOVE /source /destination</code> - Move file</li>
              <li>• <code>SUMMARY /folder</code> - Summarize documents</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Messages</CardTitle>
          <CardDescription>
            Incoming WhatsApp messages and responses
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-96">
            <div className="space-y-4">
              {messages.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  No messages yet. Send a test message to get started.
                </p>
              ) : (
                messages.map((message) => (
                  <div key={message.id} className="border rounded-lg p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-gray-500" />
                        <span className="font-medium">{message.phoneNumber}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-500">
                          {new Date(message.timestamp).toLocaleTimeString()}
                        </span>
                        <Badge 
                          variant={
                            message.status === 'completed' ? 'default' :
                            message.status === 'error' ? 'destructive' :
                            message.status === 'processing' ? 'secondary' : 'outline'
                          }
                        >
                          {message.status}
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="bg-blue-50 p-3 rounded">
                      <p className="text-sm">{message.message}</p>
                    </div>
                    
                    {message.response && (
                      <div className="bg-gray-50 p-3 rounded">
                        <p className="text-sm whitespace-pre-line">{message.response}</p>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
