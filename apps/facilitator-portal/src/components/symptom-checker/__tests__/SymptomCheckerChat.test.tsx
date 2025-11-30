import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { SymptomCheckerChat } from '../SymptomCheckerChat';
import { Message } from '../../../types/symptom-checker';

// Mock scrollIntoView
Element.prototype.scrollIntoView = jest.fn();

describe('SymptomCheckerChat', () => {
  const mockMessages: Message[] = [
    {
      role: 'assistant',
      content: 'Hello! What symptoms are you experiencing?',
      timestamp: new Date('2025-01-01T10:00:00'),
    },
    {
      role: 'user',
      content: 'I have a headache and fever',
      timestamp: new Date('2025-01-01T10:01:00'),
    },
  ];

  const mockOnSendMessage = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render messages correctly', () => {
    render(
      <SymptomCheckerChat
        messages={mockMessages}
        onSendMessage={mockOnSendMessage}
        isLoading={false}
        isComplete={false}
      />
    );

    expect(screen.getByText('Hello! What symptoms are you experiencing?')).toBeInTheDocument();
    expect(screen.getByText('I have a headache and fever')).toBeInTheDocument();
  });

  it('should display assistant messages on the left', () => {
    render(
      <SymptomCheckerChat
        messages={mockMessages}
        onSendMessage={mockOnSendMessage}
        isLoading={false}
        isComplete={false}
      />
    );

    const assistantMessage = screen
      .getByText('Hello! What symptoms are you experiencing?')
      .closest('div');
    expect(assistantMessage?.parentElement).toHaveClass('justify-start');
  });

  it('should display user messages on the right', () => {
    render(
      <SymptomCheckerChat
        messages={mockMessages}
        onSendMessage={mockOnSendMessage}
        isLoading={false}
        isComplete={false}
      />
    );

    const userMessage = screen.getByText('I have a headache and fever').closest('div');
    expect(userMessage?.parentElement).toHaveClass('justify-end');
  });

  it('should call onSendMessage when form is submitted', async () => {
    render(
      <SymptomCheckerChat
        messages={mockMessages}
        onSendMessage={mockOnSendMessage}
        isLoading={false}
        isComplete={false}
      />
    );

    const input = screen.getByPlaceholderText('Type your response...');
    const sendButton = screen.getByText('Send');

    fireEvent.change(input, { target: { value: 'I also have a cough' } });
    fireEvent.click(sendButton);

    await waitFor(() => {
      expect(mockOnSendMessage).toHaveBeenCalledWith('I also have a cough');
    });
  });

  it('should clear input after sending message', async () => {
    render(
      <SymptomCheckerChat
        messages={mockMessages}
        onSendMessage={mockOnSendMessage}
        isLoading={false}
        isComplete={false}
      />
    );

    const input = screen.getByPlaceholderText('Type your response...') as HTMLInputElement;
    const sendButton = screen.getByText('Send');

    fireEvent.change(input, { target: { value: 'Test message' } });
    fireEvent.click(sendButton);

    await waitFor(() => {
      expect(input.value).toBe('');
    });
  });

  it('should not send empty messages', () => {
    render(
      <SymptomCheckerChat
        messages={mockMessages}
        onSendMessage={mockOnSendMessage}
        isLoading={false}
        isComplete={false}
      />
    );

    const sendButton = screen.getByText('Send');
    fireEvent.click(sendButton);

    expect(mockOnSendMessage).not.toHaveBeenCalled();
  });

  it('should disable input when loading', () => {
    render(
      <SymptomCheckerChat
        messages={mockMessages}
        onSendMessage={mockOnSendMessage}
        isLoading={true}
        isComplete={false}
      />
    );

    const input = screen.getByPlaceholderText('Type your response...');
    const sendButton = screen.getByText('Send');

    expect(input).toBeDisabled();
    expect(sendButton).toBeDisabled();
  });

  it('should hide input form when complete', () => {
    render(
      <SymptomCheckerChat
        messages={mockMessages}
        onSendMessage={mockOnSendMessage}
        isLoading={false}
        isComplete={true}
      />
    );

    expect(screen.queryByPlaceholderText('Type your response...')).not.toBeInTheDocument();
  });

  it('should show loading indicator when loading', () => {
    render(
      <SymptomCheckerChat
        messages={mockMessages}
        onSendMessage={mockOnSendMessage}
        isLoading={true}
        isComplete={false}
      />
    );

    const loadingDots = screen
      .getAllByRole('generic')
      .filter((el) => el.className.includes('animate-bounce'));
    expect(loadingDots.length).toBeGreaterThan(0);
  });

  it('should display timestamps for messages', () => {
    render(
      <SymptomCheckerChat
        messages={mockMessages}
        onSendMessage={mockOnSendMessage}
        isLoading={false}
        isComplete={false}
      />
    );

    const timestamps = screen.getAllByText(/\d{1,2}:\d{2}:\d{2}/);
    expect(timestamps.length).toBe(mockMessages.length);
  });
});
