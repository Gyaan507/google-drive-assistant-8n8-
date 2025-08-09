import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Settings, Key, Shield, Webhook, Save } from 'lucide-react';

export function ConfigPanel() {
  const [config, setConfig] = useState({
    twilio: {
      accountSid: '',
      authToken: '',
      phoneNumber: '',
      webhookUrl: ''
    },
    googleDrive: {
      clientId: '',
      clientSecret: '',
      redirectUri: ''
    },
    openai: {
      apiKey: '',
      model: 'gpt-4o'
    },
    security: {
      allowedNumbers: '',
      requireConfirmation: true,
      maxFileSize: '100MB'
    }
  });

  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    // Load configuration from localStorage
    const savedConfig = localStorage.getItem('whatsapp-drive-config');
    if (savedConfig) {
      setConfig(JSON.parse(savedConfig));
    }
  }, []);

  const handleSave = () => {
    localStorage.setItem('whatsapp-drive-config', JSON.stringify(config));
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const updateConfig = (section: string, field: string, value: string | boolean) => {
    setConfig(prev => ({
      ...prev,
      [section]: {
        ...prev[section as keyof typeof prev],
        [field]: value
      }
    }));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Configuration
          </CardTitle>
          <CardDescription>
            Configure your API keys and settings
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex justify-end mb-4">
            <Button onClick={handleSave} className="flex items-center gap-2">
              <Save className="w-4 h-4" />
              {isSaved ? 'Saved!' : 'Save Configuration'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Twilio Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Webhook className="w-5 h-5" />
            Twilio WhatsApp Configuration
          </CardTitle>
          <CardDescription>
            Set up your Twilio WhatsApp sandbox or production account
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="twilio-sid">Account SID</Label>
              <Input
                id="twilio-sid"
                type="password"
                value={config.twilio.accountSid}
                onChange={(e) => updateConfig('twilio', 'accountSid', e.target.value)}
                placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
              />
            </div>
            <div>
              <Label htmlFor="twilio-token">Auth Token</Label>
              <Input
                id="twilio-token"
                type="password"
                value={config.twilio.authToken}
                onChange={(e) => updateConfig('twilio', 'authToken', e.target.value)}
                placeholder="Your auth token"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="twilio-phone">WhatsApp Number</Label>
              <Input
                id="twilio-phone"
                value={config.twilio.phoneNumber}
                onChange={(e) => updateConfig('twilio', 'phoneNumber', e.target.value)}
                placeholder="+14155238886"
              />
            </div>
            <div>
              <Label htmlFor="webhook-url">Webhook URL</Label>
              <Input
                id="webhook-url"
                value={config.twilio.webhookUrl}
                onChange={(e) => updateConfig('twilio', 'webhookUrl', e.target.value)}
                placeholder="https://your-app.com/webhook"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Google Drive Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="w-5 h-5" />
            Google Drive API Configuration
          </CardTitle>
          <CardDescription>
            Configure Google Drive OAuth2 credentials
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="google-client-id">Client ID</Label>
              <Input
                id="google-client-id"
                type="password"
                value={config.googleDrive.clientId}
                onChange={(e) => updateConfig('googleDrive', 'clientId', e.target.value)}
                placeholder="Your Google Client ID"
              />
            </div>
            <div>
              <Label htmlFor="google-client-secret">Client Secret</Label>
              <Input
                id="google-client-secret"
                type="password"
                value={config.googleDrive.clientSecret}
                onChange={(e) => updateConfig('googleDrive', 'clientSecret', e.target.value)}
                placeholder="Your Google Client Secret"
              />
            </div>
          </div>
          
          <div>
            <Label htmlFor="google-redirect">Redirect URI</Label>
            <Input
              id="google-redirect"
              value={config.googleDrive.redirectUri}
              onChange={(e) => updateConfig('googleDrive', 'redirectUri', e.target.value)}
              placeholder="http://localhost:3000/auth/callback"
            />
          </div>
        </CardContent>
      </Card>

      {/* OpenAI Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="w-5 h-5" />
            OpenAI Configuration
          </CardTitle>
          <CardDescription>
            Configure OpenAI API for document summarization
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="openai-key">API Key</Label>
              <Input
                id="openai-key"
                type="password"
                value={config.openai.apiKey}
                onChange={(e) => updateConfig('openai', 'apiKey', e.target.value)}
                placeholder="sk-..."
              />
            </div>
            <div>
              <Label htmlFor="openai-model">Model</Label>
              <select
                id="openai-model"
                value={config.openai.model}
                onChange={(e) => updateConfig('openai', 'model', e.target.value)}
                className="w-full px-3 py-2 border rounded-md"
              >
                <option value="gpt-4o">GPT-4o</option>
                <option value="gpt-4">GPT-4</option>
                <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Security Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Security Settings
          </CardTitle>
          <CardDescription>
            Configure security and safety features
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="allowed-numbers">Allowed Phone Numbers (one per line)</Label>
            <Textarea
              id="allowed-numbers"
              value={config.security.allowedNumbers}
              onChange={(e) => updateConfig('security', 'allowedNumbers', e.target.value)}
              placeholder="+1234567890&#10;+0987654321"
              rows={4}
            />
            <p className="text-sm text-gray-500 mt-1">
              Leave empty to allow all numbers (not recommended for production)
            </p>
          </div>
          
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="require-confirmation"
              checked={config.security.requireConfirmation}
              onChange={(e) => updateConfig('security', 'requireConfirmation', e.target.checked)}
            />
            <Label htmlFor="require-confirmation">
              Require CONFIRM keyword for delete operations
            </Label>
          </div>
          
          <div>
            <Label htmlFor="max-file-size">Maximum File Size for Processing</Label>
            <Input
              id="max-file-size"
              value={config.security.maxFileSize}
              onChange={(e) => updateConfig('security', 'maxFileSize', e.target.value)}
              placeholder="100MB"
            />
          </div>
        </CardContent>
      </Card>

      {/* Setup Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>Setup Instructions</CardTitle>
          <CardDescription>
            Follow these steps to get your system running
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-medium mb-2">1. Twilio WhatsApp Setup</h4>
            <ul className="text-sm text-gray-600 space-y-1 ml-4">
              <li>• Create a Twilio account at twilio.com</li>
              <li>• Set up WhatsApp Sandbox or get approved for production</li>
              <li>• Configure webhook URL to point to your server</li>
              <li>• Copy Account SID and Auth Token</li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-medium mb-2">2. Google Drive API Setup</h4>
            <ul className="text-sm text-gray-600 space-y-1 ml-4">
              <li>• Go to Google Cloud Console</li>
              <li>• Create a new project or select existing</li>
              <li>• Enable Google Drive API</li>
              <li>• Create OAuth2 credentials</li>
              <li>• Add authorized redirect URIs</li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-medium mb-2">3. OpenAI API Setup</h4>
            <ul className="text-sm text-gray-600 space-y-1 ml-4">
              <li>• Create account at openai.com</li>
              <li>• Generate API key from dashboard</li>
              <li>• Set up billing (required for API access)</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
