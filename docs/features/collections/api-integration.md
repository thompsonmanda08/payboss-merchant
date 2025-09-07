# API Integration

The API Integration feature allows merchants to integrate PayBoss payment processing into their applications through RESTful APIs and webhook callbacks.

## Overview

The API Integration module provides merchants with:
- **API Key Management** - Generate and manage authentication keys
- **Webhook Configuration** - Set up callback URLs for payment notifications
- **Till Number Generation** - Create merchant-specific payment identifiers
- **Transaction Monitoring** - Real-time payment status tracking
- **Documentation Access** - Interactive API documentation

## File Structure

```
src/app/dashboard/[workspaceID]/collections/api-integration/
├── page.tsx                    # Main API integration interface
├── components/
│   ├── api-key-section.tsx     # API key generation and management
│   ├── webhook-config.tsx      # Webhook URL configuration
│   ├── till-management.tsx     # Till number operations
│   └── integration-docs.tsx    # API documentation viewer
```

## Server Actions

### Workspace Actions (`workspace-actions.ts`)

#### `setupWorkspaceAPIKey()`
Generates or retrieves API keys for workspace integration.

```typescript
export async function setupWorkspaceAPIKey(): Promise<APIResponse> {
  try {
    const session = await getWorkspaceSession();
    const workspaceID = session?.activeWorkspace?.id;
    
    const res = await authenticatedApiClient({
      url: `workspace/${workspaceID}/api-key/setup`,
      method: 'POST'
    });
    
    return successResponse(res.data, 'API key configured successfully');
  } catch (error) {
    return handleError(error, 'POST | SETUP_API_KEY', 'workspace/api-key/setup');
  }
}
```

#### `generateWorkspaceTillNumber()`
Creates till numbers for payment collection.

```typescript
export async function generateWorkspaceTillNumber(
  tillData: TillNumberRequest
): Promise<APIResponse> {
  try {
    const session = await getWorkspaceSession();
    const workspaceID = session?.activeWorkspace?.id;
    
    const res = await authenticatedApiClient({
      url: `workspace/${workspaceID}/till-number/generate`,
      method: 'POST',
      data: tillData
    });
    
    return successResponse(res.data, 'Till number generated successfully');
  } catch (error) {
    return handleError(error, 'POST | GENERATE_TILL', 'workspace/till-number');
  }
}
```

#### `updateWorkspaceCallback()`
Updates webhook callback URLs for payment notifications.

```typescript
export async function updateWorkspaceCallback(
  callbackData: CallbackConfiguration
): Promise<APIResponse> {
  try {
    const session = await getWorkspaceSession();
    const workspaceID = session?.activeWorkspace?.id;
    
    const res = await authenticatedApiClient({
      url: `workspace/${workspaceID}/callback/update`,
      method: 'PUT',
      data: callbackData
    });
    
    return successResponse(res.data, 'Callback URL updated successfully');
  } catch (error) {
    return handleError(error, 'PUT | UPDATE_CALLBACK', 'workspace/callback');
  }
}
```

## UI Components

### API Key Management Component

```tsx
// components/api-key-section.tsx
import { useState } from 'react';
import { Button, Card, Input } from '@heroui/react';
import { setupWorkspaceAPIKey } from '@/app/_actions/workspace-actions';

export const APIKeySection = () => {
  const [apiKey, setApiKey] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerateKey = async () => {
    setIsLoading(true);
    try {
      const result = await setupWorkspaceAPIKey();
      if (result.success) {
        setApiKey(result.data.api_key);
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error('Failed to generate API key');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">API Key Management</h3>
      
      <div className="space-y-4">
        <Input
          label="API Key"
          value={apiKey}
          readOnly
          endContent={
            <Button
              size="sm"
              onClick={() => navigator.clipboard.writeText(apiKey)}
              disabled={!apiKey}
            >
              Copy
            </Button>
          }
        />
        
        <Button
          color="primary"
          onClick={handleGenerateKey}
          isLoading={isLoading}
        >
          {apiKey ? 'Regenerate API Key' : 'Generate API Key'}
        </Button>
      </div>
    </Card>
  );
};
```

### Webhook Configuration Component

```tsx
// components/webhook-config.tsx
import { useState } from 'react';
import { Button, Card, Input } from '@heroui/react';
import { updateWorkspaceCallback } from '@/app/_actions/workspace-actions';

export const WebhookConfig = () => {
  const [callbackUrl, setCallbackUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleUpdateCallback = async () => {
    setIsLoading(true);
    try {
      const result = await updateWorkspaceCallback({
        callback_url: callbackUrl,
        events: ['payment.completed', 'payment.failed']
      });
      
      if (result.success) {
        toast.success('Webhook URL updated successfully');
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error('Failed to update webhook URL');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">Webhook Configuration</h3>
      
      <div className="space-y-4">
        <Input
          label="Callback URL"
          placeholder="https://your-domain.com/webhooks/payboss"
          value={callbackUrl}
          onChange={(e) => setCallbackUrl(e.target.value)}
          description="URL where payment notifications will be sent"
        />
        
        <Button
          color="primary"
          onClick={handleUpdateCallback}
          isLoading={isLoading}
          disabled={!callbackUrl}
        >
          Update Webhook URL
        </Button>
      </div>
    </Card>
  );
};
```

## API Integration Workflow

### 1. API Key Setup
```mermaid
sequenceDiagram
    participant UI as Frontend
    participant SA as Server Action
    participant API as PayBoss API
    
    UI->>SA: setupWorkspaceAPIKey()
    SA->>API: POST /workspace/{id}/api-key/setup
    API-->>SA: API Key Response
    SA-->>UI: Success with API Key
    UI->>UI: Display API Key to User
```

### 2. Till Number Generation
```mermaid
sequenceDiagram
    participant UI as Frontend
    participant SA as Server Action
    participant API as PayBoss API
    
    UI->>SA: generateWorkspaceTillNumber(tillData)
    SA->>API: POST /workspace/{id}/till-number/generate
    API-->>SA: Till Number Response
    SA-->>UI: Success with Till Number
    UI->>UI: Display Till Number
```

### 3. Webhook Configuration
```mermaid
sequenceDiagram
    participant UI as Frontend
    participant SA as Server Action
    participant API as PayBoss API
    
    UI->>SA: updateWorkspaceCallback(callbackData)
    SA->>API: PUT /workspace/{id}/callback/update
    API-->>SA: Callback Configuration Response
    SA-->>UI: Success Confirmation
    UI->>UI: Show Success Message
```

## Integration Examples

### JavaScript/Node.js Integration

```javascript
// Example: Creating a payment request
const paybossClient = new PayBossClient({
  apiKey: 'your-api-key',
  baseUrl: 'https://api.payboss.com'
});

// Create payment
const payment = await paybossClient.createPayment({
  amount: 1000,
  currency: 'ZMW',
  tillNumber: 'your-till-number',
  customerEmail: 'customer@example.com',
  reference: 'ORDER-123',
  callbackUrl: 'https://your-domain.com/webhooks/payboss'
});

console.log('Payment URL:', payment.paymentUrl);
```

### Webhook Handler Example

```javascript
// Express.js webhook handler
app.post('/webhooks/payboss', express.raw({type: 'application/json'}), (req, res) => {
  const payload = req.body;
  const signature = req.headers['x-payboss-signature'];
  
  // Verify webhook signature
  if (!verifyWebhookSignature(payload, signature)) {
    return res.status(400).send('Invalid signature');
  }
  
  const event = JSON.parse(payload);
  
  switch (event.type) {
    case 'payment.completed':
      handlePaymentSuccess(event.data);
      break;
    case 'payment.failed':
      handlePaymentFailure(event.data);
      break;
    default:
      console.log('Unknown event type:', event.type);
  }
  
  res.status(200).send('OK');
});
```

## Security Considerations

### API Key Security
- **Environment Variables** - Store API keys in secure environment variables
- **Key Rotation** - Regularly rotate API keys for enhanced security
- **Scope Limitation** - Use workspace-specific keys for isolated access

### Webhook Security
- **Signature Verification** - Always verify webhook signatures
- **HTTPS Only** - Use HTTPS endpoints for webhook URLs
- **IP Whitelisting** - Consider whitelisting PayBoss IP addresses

### Rate Limiting
- **Request Limits** - Respect API rate limits (1000 requests/hour)
- **Retry Logic** - Implement exponential backoff for retries
- **Error Handling** - Handle rate limit errors gracefully

## Testing & Monitoring

### Integration Testing
```typescript
// Test API key generation
describe('API Integration', () => {
  it('should generate API key successfully', async () => {
    const result = await setupWorkspaceAPIKey();
    expect(result.success).toBe(true);
    expect(result.data.api_key).toBeDefined();
  });

  it('should update webhook URL', async () => {
    const callbackData = {
      callback_url: 'https://test.example.com/webhook',
      events: ['payment.completed']
    };
    
    const result = await updateWorkspaceCallback(callbackData);
    expect(result.success).toBe(true);
  });
});
```

### Monitoring & Logs
- **Transaction Logs** - Monitor API usage and transaction flow
- **Error Tracking** - Track and alert on integration failures
- **Performance Metrics** - Monitor API response times and success rates

## Troubleshooting

### Common Issues

**Invalid API Key**
```
Error: 401 Unauthorized - Invalid API key
```
Solution: Regenerate API key and update your application configuration.

**Webhook Not Receiving Events**
```
Webhook URL not responding or returning non-200 status
```
Solution: 
1. Verify webhook URL is accessible
2. Check HTTPS certificate validity
3. Ensure webhook endpoint returns 200 status

**Rate Limit Exceeded**
```
Error: 429 Too Many Requests
```
Solution: Implement rate limiting and retry logic with exponential backoff.

## Related Documentation

- [Transaction Actions](../../api/server-actions.md#transaction-actions) - Transaction management APIs
- [Workspace Management](../workspaces/multi-tenant.md) - Workspace configuration
- [Authentication](../authentication/jwt-sessions.md) - API authentication
- [Webhooks](../../api/external-integrations.md) - Webhook implementation details