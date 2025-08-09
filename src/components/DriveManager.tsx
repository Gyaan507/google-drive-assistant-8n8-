import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { HardDrive, Folder, File, Trash2, Move, Eye } from 'lucide-react';
import { DriveService } from '../services/DriveService';

interface DriveFile {
  id: string;
  name: string;
  type: 'folder' | 'file';
  mimeType: string;
  size?: number;
  modifiedTime: string;
  path: string;
}

interface DriveManagerProps {
  onAuditEntry: (entry: any) => void;
}

export function DriveManager({ onAuditEntry }: DriveManagerProps) {
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [currentPath, setCurrentPath] = useState('/');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const driveService = new DriveService();

  useEffect(() => {
    checkAuthentication();
  }, []);

  const checkAuthentication = async () => {
    try {
      const authStatus = await driveService.checkAuth();
      setIsAuthenticated(authStatus);
      if (authStatus) {
        loadFiles('/');
      }
    } catch (error) {
      console.error('Auth check failed:', error);
    }
  };

  const loadFiles = async (path: string) => {
    setIsLoading(true);
    try {
      const fileList = await driveService.listFiles(path);
      setFiles(fileList);
      setCurrentPath(path);
    } catch (error) {
      console.error('Failed to load files:', error);
      onAuditEntry({
        phoneNumber: 'system',
        command: `LIST ${path}`,
        action: 'LIST',
        result: `Error: ${error}`,
        status: 'error'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAuthenticate = async () => {
    try {
      await driveService.authenticate();
      setIsAuthenticated(true);
      loadFiles('/');
    } catch (error) {
      console.error('Authentication failed:', error);
    }
  };

  const handleFileSelect = (fileId: string) => {
    setSelectedFiles(prev => 
      prev.includes(fileId) 
        ? prev.filter(id => id !== fileId)
        : [...prev, fileId]
    );
  };

  const handleDelete = async () => {
    if (selectedFiles.length === 0) return;
    
    const confirmed = window.confirm(
      `Are you sure you want to delete ${selectedFiles.length} file(s)? This action cannot be undone.`
    );
    
    if (!confirmed) return;

    try {
      for (const fileId of selectedFiles) {
        const file = files.find(f => f.id === fileId);
        if (file) {
          await driveService.deleteFile(file.path);
          onAuditEntry({
            phoneNumber: 'system',
            command: `DELETE ${file.path}`,
            action: 'DELETE',
            result: `Successfully deleted ${file.name}`,
            status: 'success'
          });
        }
      }
      
      setSelectedFiles([]);
      loadFiles(currentPath);
    } catch (error) {
      console.error('Delete failed:', error);
      onAuditEntry({
        phoneNumber: 'system',
        command: 'DELETE',
        action: 'DELETE',
        result: `Error: ${error}`,
        status: 'error'
      });
    }
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'Unknown';
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  if (!isAuthenticated) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HardDrive className="w-5 h-5" />
            Google Drive Authentication
          </CardTitle>
          <CardDescription>
            Connect to your Google Drive to manage files
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center py-8">
          <p className="text-gray-600 mb-4">
            You need to authenticate with Google Drive to access your files.
          </p>
          <Button onClick={handleAuthenticate}>
            Connect Google Drive
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HardDrive className="w-5 h-5" />
            Drive Manager
          </CardTitle>
          <CardDescription>
            Browse and manage your Google Drive files
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Current path:</span>
              <Badge variant="outline">{currentPath}</Badge>
            </div>
            
            <div className="flex gap-2">
              {selectedFiles.length > 0 && (
                <Button 
                  variant="destructive" 
                  size="sm"
                  onClick={handleDelete}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete ({selectedFiles.length})
                </Button>
              )}
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => loadFiles(currentPath)}
                disabled={isLoading}
              >
                Refresh
              </Button>
            </div>
          </div>

          <ScrollArea className="h-96">
            {isLoading ? (
              <div className="text-center py-8">
                <p className="text-gray-500">Loading files...</p>
              </div>
            ) : files.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">No files found in this directory.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {files.map((file) => (
                  <div 
                    key={file.id}
                    className={`flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 cursor-pointer ${
                      selectedFiles.includes(file.id) ? 'bg-blue-50 border-blue-200' : ''
                    }`}
                    onClick={() => handleFileSelect(file.id)}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={selectedFiles.includes(file.id)}
                        onChange={() => handleFileSelect(file.id)}
                        onClick={(e) => e.stopPropagation()}
                      />
                      
                      {file.type === 'folder' ? (
                        <Folder className="w-5 h-5 text-blue-500" />
                      ) : (
                        <File className="w-5 h-5 text-gray-500" />
                      )}
                      
                      <div>
                        <p className="font-medium">{file.name}</p>
                        <p className="text-sm text-gray-500">
                          {file.type === 'file' && `${formatFileSize(file.size)} • `}
                          {new Date(file.modifiedTime).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {file.mimeType.split('/')[1] || file.type}
                      </Badge>
                      
                      {file.type === 'folder' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            loadFiles(file.path);
                          }}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
