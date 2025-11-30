# Multi-Factor Authentication (MFA) Implementation

## Overview

This document describes the Multi-Factor Authentication (MFA) implementation for the Aarogya Connect User Service. MFA is required for doctors and facilitators to enhance security.

## Features

- **TOTP-based MFA**: Uses Time-based One-Time Password (TOTP) algorithm
- **QR Code Generation**: Generates QR codes for easy setup with authenticator apps
- **Role-based Requirement**: MFA is enforced for doctors and facilitators during login
- **Secure Storage**: MFA secrets are encrypted and stored securely in the database

## API Endpoints

### 1. Setup MFA

**POST** `/api/users/mfa/setup`

Generates a new MFA secret and QR code for the authenticated user.

**Authentication**: Required (JWT token)

**Response**:

```json
{
  "success": true,
  "data": {
    "secret": "JBSWY3DPEHPK3PXP",
    "qrCodeUrl": "data:image/png;base64,..."
  },
  "message": "MFA setup initiated. Please scan the QR code with your authenticator app and verify with a token."
}
```

### 2. Verify and Enable MFA

**POST** `/api/users/mfa/verify`

Verifies the MFA token and enables MFA for the user.

**Authentication**: Required (JWT token)

**Request Body**:

```json
{
  "token": "123456"
}
```

**Response**:

```json
{
  "success": true,
  "message": "MFA enabled successfully"
}
```

### 3. Disable MFA

**POST** `/api/users/mfa/disable`

Disables MFA for the authenticated user after verifying the token.

**Authentication**: Required (JWT token)

**Request Body**:

```json
{
  "token": "123456"
}
```

**Response**:

```json
{
  "success": true,
  "message": "MFA disabled successfully"
}
```

### 4. Get MFA Status

**GET** `/api/users/mfa/status`

Returns the MFA status for the authenticated user.

**Authentication**: Required (JWT token)

**Response**:

```json
{
  "success": true,
  "data": {
    "mfaEnabled": true
  }
}
```

### 5. Login with MFA

**POST** `/api/auth/login`

Standard login endpoint. If MFA is enabled for doctors/facilitators, returns a session ID instead of tokens.

**Request Body**:

```json
{
  "email": "doctor@example.com",
  "password": "Password123!"
}
```

**Response (MFA Required)**:

```json
{
  "mfaRequired": true,
  "sessionId": "user-123_1234567890",
  "message": "MFA verification required"
}
```

**Response (No MFA)**:

```json
{
  "user": {
    "id": "user-123",
    "email": "doctor@example.com",
    "role": "doctor",
    "isVerified": true
  },
  "tokens": {
    "accessToken": "...",
    "refreshToken": "..."
  }
}
```

### 6. Verify MFA and Complete Login

**POST** `/api/auth/verify-mfa`

Completes the login process after MFA verification.

**Request Body**:

```json
{
  "sessionId": "user-123_1234567890",
  "token": "123456"
}
```

**Response**:

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user-123",
      "email": "doctor@example.com",
      "role": "doctor",
      "isVerified": true
    },
    "tokens": {
      "accessToken": "...",
      "refreshToken": "..."
    }
  }
}
```

## Implementation Details

### Database Schema

The `users` table includes the following MFA-related fields:

- `mfa_enabled` (BOOLEAN): Whether MFA is enabled for the user
- `mfa_secret` (VARCHAR): The TOTP secret (base32 encoded)

### MFA Flow

1. **Setup Phase**:
   - User calls `/api/users/mfa/setup`
   - System generates a TOTP secret
   - Secret is stored in database (not yet enabled)
   - QR code is generated and returned to user
   - User scans QR code with authenticator app (Google Authenticator, Authy, etc.)

2. **Verification Phase**:
   - User enters 6-digit code from authenticator app
   - User calls `/api/users/mfa/verify` with the token
   - System verifies the token against the stored secret
   - If valid, MFA is enabled for the user

3. **Login Phase** (for doctors and facilitators with MFA enabled):
   - User enters email and password
   - System verifies credentials
   - Instead of returning tokens, system creates a pending session in Redis (5-minute TTL)
   - Returns `mfaRequired: true` and a `sessionId`
   - User enters 6-digit MFA code
   - User calls `/api/auth/verify-mfa` with sessionId and token
   - System verifies MFA token
   - If valid, returns user data and JWT tokens

### Security Considerations

- MFA secrets are stored securely in the database
- Pending MFA sessions expire after 5 minutes
- TOTP tokens have a 30-second window with ±2 time steps tolerance for clock skew
- MFA is enforced only for doctors and facilitators (high-privilege roles)
- Patients can optionally enable MFA but it's not enforced

### Dependencies

- **speakeasy**: TOTP generation and verification
- **qrcode**: QR code generation for easy setup

### Testing

Comprehensive unit tests are provided for:

- MFA service methods (setup, verify, disable, status check)
- MFA routes (all endpoints)
- Auth service integration with MFA login flow

Run tests with:

```bash
pnpm test -- --testPathPattern=mfa
```

## Usage Example

### Setting up MFA (Frontend)

```typescript
// 1. Setup MFA
const setupResponse = await fetch('/api/users/mfa/setup', {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${accessToken}`,
    'Content-Type': 'application/json',
  },
});

const { data } = await setupResponse.json();
// Display data.qrCodeUrl as an image for user to scan

// 2. User scans QR code and enters token from authenticator app
const verifyResponse = await fetch('/api/users/mfa/verify', {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${accessToken}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({ token: userEnteredToken }),
});

// MFA is now enabled
```

### Login with MFA (Frontend)

```typescript
// 1. Initial login
const loginResponse = await fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password }),
});

const loginData = await loginResponse.json();

if (loginData.mfaRequired) {
  // 2. Prompt user for MFA token
  const mfaToken = prompt('Enter your 6-digit MFA code:');

  // 3. Verify MFA and complete login
  const mfaResponse = await fetch('/api/auth/verify-mfa', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sessionId: loginData.sessionId,
      token: mfaToken,
    }),
  });

  const { data } = await mfaResponse.json();
  // Store data.tokens.accessToken and data.tokens.refreshToken
} else {
  // No MFA required, tokens are in loginData.tokens
}
```

## Requirements Satisfied

This implementation satisfies the following requirements from the spec:

- **Requirement 1.1**: Multi-factor authentication for doctors and facilitators
- **Requirement 14.3**: Enhanced security with MFA for high-privilege roles

## Future Enhancements

- Backup codes for account recovery
- SMS-based MFA as an alternative to TOTP
- Remember device functionality
- MFA enforcement policies at organization level
