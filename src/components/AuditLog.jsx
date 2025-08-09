import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { FileText, Download, Search, Filter } from 'lucide-react';

interface AuditEntry {
  id: string;
  timestamp: string;
  phoneNumber: string;
  command: string;
  action: string;
  result: string;
  status: 'success' | 'error' | 'warning';
}

interface AuditLogProps {
  entries: AuditEntry[];
}

export function AuditLog({ entries }: AuditLogProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredEntries = entries.filter(entry => {
    const matchesSearch = 
      entry.phoneNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.command.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.result.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || entry.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const exportLog = () => {
    const csvContent = [
      ['Timestamp', 'Phone Number', 'Command', 'Action', 'Result', 'Status'],
      ...filteredEntries.map(entry => [
        entry.timestamp,
        entry.phoneNumber,
        entry.command,
        entry.action,
        entry.result.replace(/\n/g, ' '),
        entry.status
      ])
    ].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-log-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'default';
      case 'error': return 'destructive';
      case 'warning': return 'secondary';
      default: return 'outline';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-5 h-5" />
          Audit Log
        </CardTitle>
        <CardDescription>
          Track all WhatsApp commands and Drive operations
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex gap-4 mb-6">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search logs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border rounded-md"
          >
            <option value="all">All Status</option>
            <option value="success">Success</option>
            <option value="error">Error</option>
            <option value="warning">Warning</option>
          </select>
          
          <Button variant="outline" onClick={exportLog}>
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
        </div>

        <ScrollArea className="h-96">
          {filteredEntries.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">
                {entries.length === 0 ? 'No audit entries yet.' : 'No entries match your filters.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredEntries.map((entry) => (
                <div key={entry.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Badge variant={getStatusColor(entry.status)}>
                        {entry.status}
                      </Badge>
                      <span className="font-medium">{entry.action}</span>
                      <span className="text-sm text-gray-500">
                        from {entry.phoneNumber}
                      </span>
                    </div>
                    <span className="text-sm text-gray-500">
                      {new Date(entry.timestamp).toLocaleString()}
                    </span>
                  </div>
                  
                  <div className="space-y-2">
                    <div>
                      <span className="text-sm font-medium text-gray-600">Command:</span>
                      <p className="text-sm bg-gray-50 p-2 rounded mt-1">{entry.command}</p>
                    </div>
                    
                    <div>
                      <span className="text-sm font-medium text-gray-600">Result:</span>
                      <p className="text-sm bg-gray-50 p-2 rounded mt-1 whitespace-pre-line">
                        {entry.result}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
