# Contributing to Aarogya Connect

Thank you for your interest in contributing to Aarogya Connect! This document provides guidelines and instructions for contributing.

## Code of Conduct

- Be respectful and inclusive
- Focus on constructive feedback
- Help create a positive environment

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/your-username/aarogya-connect.git`
3. Follow the [Quick Start Guide](./QUICKSTART.md) to set up your development environment
4. Create a feature branch: `git checkout -b feature/your-feature-name`

## Development Workflow

### 1. Before You Start

- Check existing issues and PRs to avoid duplicate work
- Discuss major changes in an issue first
- Review the [Architecture](./ARCHITECTURE.md) and [Design](./.kiro/specs/aarogya-connect/design.md) documents

### 2. Making Changes

```bash
# Create a feature branch
git checkout -b feature/your-feature-name

# Make your changes
# ...

# Run tests
npm run test

# Run linter
npm run lint

# Format code
npm run format

# Type check
npm run type-check
```

### 3. Commit Guidelines

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples:**
```bash
git commit -m "feat(user-service): add JWT authentication"
git commit -m "fix(patient-portal): resolve login redirect issue"
git commit -m "docs: update README with setup instructions"
```

### 4. Pull Request Process

1. Update documentation if needed
2. Ensure all tests pass
3. Update the CHANGELOG.md if applicable
4. Push to your fork: `git push origin feature/your-feature-name`
5. Create a Pull Request with a clear description

**PR Title Format:**
```
<type>(<scope>): <description>
```

**PR Description Should Include:**
- What changes were made
- Why the changes were necessary
- How to test the changes
- Screenshots (if UI changes)
- Related issue numbers

## Code Standards

### TypeScript

- Use strict TypeScript mode
- Avoid `any` types when possible
- Document complex functions with JSDoc comments
- Use meaningful variable and function names

```typescript
// Good
interface UserProfile {
  id: string;
  email: string;
  role: UserRole;
}

// Bad
interface Data {
  x: any;
  y: any;
}
```

### React/Next.js

- Use functional components with hooks
- Keep components small and focused
- Use TypeScript for props
- Follow the project's file structure

```typescript
// Good
interface ButtonProps {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary';
}

export const Button: React.FC<ButtonProps> = ({ label, onClick, variant = 'primary' }) => {
  return <button onClick={onClick}>{label}</button>;
};
```

### Backend Services

- Use dependency injection
- Write unit tests for business logic
- Handle errors gracefully
- Log appropriately (avoid sensitive data)

```typescript
// Good
export class UserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly logger: Logger
  ) {}

  async createUser(data: CreateUserDto): Promise<User> {
    try {
      return await this.userRepository.create(data);
    } catch (error) {
      this.logger.error('Failed to create user', { error });
      throw new InternalServerError('User creation failed');
    }
  }
}
```

## Testing

### Unit Tests

- Write tests for all business logic
- Aim for 80%+ code coverage
- Use descriptive test names

```typescript
describe('UserService', () => {
  describe('createUser', () => {
    it('should create a user with valid data', async () => {
      // Arrange
      const userData = { email: 'test@example.com', password: 'password123' };

      // Act
      const user = await userService.createUser(userData);

      // Assert
      expect(user.email).toBe(userData.email);
    });

    it('should throw error for duplicate email', async () => {
      // Test implementation
    });
  });
});
```

### Integration Tests

- Test API endpoints
- Test database interactions
- Use test containers when possible

### E2E Tests

- Test critical user flows
- Test across different browsers
- Test responsive design

## Documentation

- Update README.md for user-facing changes
- Update ARCHITECTURE.md for architectural changes
- Add JSDoc comments for public APIs
- Update .env.example for new environment variables

## Project Structure

When adding new code:

### Backend Service
```
apps/new-service/
├── src/
│   ├── main.ts
│   ├── controllers/
│   ├── services/
│   ├── repositories/
│   ├── models/
│   └── utils/
├── package.json
├── tsconfig.json
└── Dockerfile
```

### Frontend App
```
apps/new-portal/
├── src/
│   ├── app/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   └── types/
├── package.json
├── tsconfig.json
└── next.config.js
```

### Shared Package
```
packages/new-package/
├── src/
│   └── index.ts
├── package.json
└── tsconfig.json
```

## Review Process

1. Automated checks must pass (CI/CD)
2. Code review by at least one maintainer
3. All comments must be addressed
4. Approval required before merge

## Questions?

- Open an issue for bugs or feature requests
- Start a discussion for questions
- Contact the maintainers for urgent matters

## License

By contributing, you agree that your contributions will be licensed under the project's license.

Thank you for contributing to Aarogya Connect! 🙏
