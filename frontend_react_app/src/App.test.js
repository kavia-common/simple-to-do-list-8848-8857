import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

test('renders to-do list UI and supports adding/removing a task', () => {
  // Ensure test isolation if localStorage persists between tests
  window.localStorage.clear();

  render(<App />);

  // Heading present
  expect(screen.getByRole('heading', { name: /to.?do list/i })).toBeInTheDocument();

  // Input and Add button present
  const input = screen.getByLabelText(/task name/i);
  const addButton = screen.getByRole('button', { name: /add/i });
  expect(input).toBeInTheDocument();
  expect(addButton).toBeInTheDocument();

  // Add a task
  fireEvent.change(input, { target: { value: 'Test task' } });
  fireEvent.click(addButton);

  // Task appears
  expect(screen.getByText('Test task')).toBeInTheDocument();

  // Delete the task
  const deleteButton = screen.getByRole('button', { name: /delete task: test task/i });
  fireEvent.click(deleteButton);

  // Task removed
  expect(screen.queryByText('Test task')).not.toBeInTheDocument();
});
