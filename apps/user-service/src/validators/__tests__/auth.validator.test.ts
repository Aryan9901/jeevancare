import {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
} from '../auth.validator';

describe('Auth Validators', () => {
  describe('registerSchema', () => {
    const validRegisterData = {
      email: 'test@example.com',
      password: 'Password123!',
      role: 'patient' as const,
      firstName: 'John',
      lastName: 'Doe',
    };

    it('should validate correct registration data', () => {
      const result = registerSchema.safeParse(validRegisterData);
      expect(result.success).toBe(true);
    });

    it('should validate with optional fields', () => {
      const dataWithOptionals = {
        ...validRegisterData,
        phone: '+919876543210',
        dateOfBirth: '1990-01-01',
        gender: 'male' as const,
        languagePreference: 'en',
      };
      const result = registerSchema.safeParse(dataWithOptionals);
      expect(result.success).toBe(true);
    });

    describe('email validation', () => {
      it('should reject invalid email', () => {
        const data = { ...validRegisterData, email: 'invalid-email' };
        const result = registerSchema.safeParse(data);
        expect(result.success).toBe(false);
      });

      it('should reject empty email', () => {
        const data = { ...validRegisterData, email: '' };
        const result = registerSchema.safeParse(data);
        expect(result.success).toBe(false);
      });
    });

    describe('password validation', () => {
      it('should reject password without uppercase', () => {
        const data = { ...validRegisterData, password: 'password123!' };
        const result = registerSchema.safeParse(data);
        expect(result.success).toBe(false);
      });

      it('should reject password without lowercase', () => {
        const data = { ...validRegisterData, password: 'PASSWORD123!' };
        const result = registerSchema.safeParse(data);
        expect(result.success).toBe(false);
      });

      it('should reject password without number', () => {
        const data = { ...validRegisterData, password: 'Password!' };
        const result = registerSchema.safeParse(data);
        expect(result.success).toBe(false);
      });

      it('should reject password without special character', () => {
        const data = { ...validRegisterData, password: 'Password123' };
        const result = registerSchema.safeParse(data);
        expect(result.success).toBe(false);
      });

      it('should reject password shorter than 8 characters', () => {
        const data = { ...validRegisterData, password: 'Pass1!' };
        const result = registerSchema.safeParse(data);
        expect(result.success).toBe(false);
      });

      it('should accept strong password', () => {
        const data = { ...validRegisterData, password: 'StrongP@ssw0rd!' };
        const result = registerSchema.safeParse(data);
        expect(result.success).toBe(true);
      });
    });

    describe('role validation', () => {
      it('should accept patient role', () => {
        const data = { ...validRegisterData, role: 'patient' as const };
        const result = registerSchema.safeParse(data);
        expect(result.success).toBe(true);
      });

      it('should accept doctor role', () => {
        const data = { ...validRegisterData, role: 'doctor' as const };
        const result = registerSchema.safeParse(data);
        expect(result.success).toBe(true);
      });

      it('should accept facilitator role', () => {
        const data = { ...validRegisterData, role: 'facilitator' as const };
        const result = registerSchema.safeParse(data);
        expect(result.success).toBe(true);
      });

      it('should reject invalid role', () => {
        const data = { ...validRegisterData, role: 'admin' as any };
        const result = registerSchema.safeParse(data);
        expect(result.success).toBe(false);
      });
    });

    describe('phone validation', () => {
      it('should accept valid phone number with country code', () => {
        const data = { ...validRegisterData, phone: '+919876543210' };
        const result = registerSchema.safeParse(data);
        expect(result.success).toBe(true);
      });

      it('should accept valid phone number without plus', () => {
        const data = { ...validRegisterData, phone: '919876543210' };
        const result = registerSchema.safeParse(data);
        expect(result.success).toBe(true);
      });

      it('should reject invalid phone number', () => {
        const data = { ...validRegisterData, phone: '123' };
        const result = registerSchema.safeParse(data);
        expect(result.success).toBe(false);
      });
    });

    describe('name validation', () => {
      it('should reject empty first name', () => {
        const data = { ...validRegisterData, firstName: '' };
        const result = registerSchema.safeParse(data);
        expect(result.success).toBe(false);
      });

      it('should reject empty last name', () => {
        const data = { ...validRegisterData, lastName: '' };
        const result = registerSchema.safeParse(data);
        expect(result.success).toBe(false);
      });
    });

    describe('dateOfBirth validation', () => {
      it('should accept valid date format', () => {
        const data = { ...validRegisterData, dateOfBirth: '1990-01-01' };
        const result = registerSchema.safeParse(data);
        expect(result.success).toBe(true);
      });

      it('should reject invalid date format', () => {
        const data = { ...validRegisterData, dateOfBirth: '01/01/1990' };
        const result = registerSchema.safeParse(data);
        expect(result.success).toBe(false);
      });
    });

    describe('gender validation', () => {
      it('should accept male', () => {
        const data = { ...validRegisterData, gender: 'male' as const };
        const result = registerSchema.safeParse(data);
        expect(result.success).toBe(true);
      });

      it('should accept female', () => {
        const data = { ...validRegisterData, gender: 'female' as const };
        const result = registerSchema.safeParse(data);
        expect(result.success).toBe(true);
      });

      it('should accept other', () => {
        const data = { ...validRegisterData, gender: 'other' as const };
        const result = registerSchema.safeParse(data);
        expect(result.success).toBe(true);
      });

      it('should reject invalid gender', () => {
        const data = { ...validRegisterData, gender: 'unknown' as any };
        const result = registerSchema.safeParse(data);
        expect(result.success).toBe(false);
      });
    });
  });

  describe('loginSchema', () => {
    const validLoginData = {
      email: 'test@example.com',
      password: 'Password123!',
    };

    it('should validate correct login data', () => {
      const result = loginSchema.safeParse(validLoginData);
      expect(result.success).toBe(true);
    });

    it('should reject invalid email', () => {
      const data = { ...validLoginData, email: 'invalid-email' };
      const result = loginSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it('should reject empty password', () => {
      const data = { ...validLoginData, password: '' };
      const result = loginSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it('should reject missing email', () => {
      const data = { password: 'Password123!' };
      const result = loginSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it('should reject missing password', () => {
      const data = { email: 'test@example.com' };
      const result = loginSchema.safeParse(data);
      expect(result.success).toBe(false);
    });
  });

  describe('refreshTokenSchema', () => {
    it('should validate correct refresh token data', () => {
      const data = { refreshToken: 'valid-token-string' };
      const result = refreshTokenSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it('should reject empty refresh token', () => {
      const data = { refreshToken: '' };
      const result = refreshTokenSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it('should reject missing refresh token', () => {
      const data = {};
      const result = refreshTokenSchema.safeParse(data);
      expect(result.success).toBe(false);
    });
  });
});
