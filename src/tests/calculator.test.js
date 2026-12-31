const { spawnSync } = require('node:child_process');
const path = require('node:path');
const { calculate, modulo, power, squareRoot } = require('../calculator');

describe('modulo', () => {
  test('returns the remainder', () => {
    expect(modulo(5, 2)).toBe(1);
    expect(modulo(10, 3)).toBe(1);
    expect(modulo(-10, 3)).toBe(-1);
  });

  test('rejects a zero divisor', () => {
    expect(() => modulo(10, 0)).toThrow('Modulo by zero');
  });
});

describe('power', () => {
  test('raises a base to an exponent', () => {
    expect(power(2, 3)).toBe(8);
    expect(power(2, -2)).toBe(0.25);
  });
});

describe('squareRoot', () => {
  test('returns the square root', () => {
    expect(squareRoot(16)).toBe(4);
    expect(squareRoot(9)).toBe(3);
  });

  test('rejects negative numbers', () => {
    expect(() => squareRoot(-1)).toThrow('Square root of a negative number');
  });
});

describe('calculate', () => {
  test('adds the numbers from the image', () => {
    expect(calculate(2, '+', 3)).toBe(5);
  });

  test('subtracts the numbers from the image', () => {
    expect(calculate(10, '-', 4)).toBe(6);
  });

  test('multiplies the numbers from the image', () => {
    expect(calculate(45, '*', 2)).toBe(90);
  });

  test('divides the numbers from the image', () => {
    expect(calculate(20, '/', 5)).toBe(4);
  });

  test('supports decimal and negative operands', () => {
    expect(calculate(-2.5, '+', 1.25)).toBe(-1.25);
    expect(calculate(-3, '*', 2)).toBe(-6);
  });

  test('supports the multiplication and division symbols shown in the UI', () => {
    expect(calculate(6, '×', 7)).toBe(42);
    expect(calculate(42, '÷', 7)).toBe(6);
  });

  test('supports modulo and exponentiation', () => {
    expect(calculate(5, '%', 2)).toBe(1);
    expect(calculate(10, '%', 3)).toBe(1);
    expect(calculate(2, '^', 3)).toBe(8);
    expect(calculate(2, '**', 3)).toBe(8);
  });

  test.each(['/', '÷'])('rejects division by zero for %s', (operator) => {
    expect(() => calculate(10, operator, 0)).toThrow('Division by zero');
    expect(() => calculate(10, operator, -0)).toThrow('Division by zero');
  });

  test('rejects unsupported operations', () => {
    expect(() => calculate(1, '&', 2)).toThrow('Unsupported operation: &');
  });
});

describe('calculator CLI', () => {
  const calculatorPath = path.resolve(__dirname, '../calculator.js');

  function runCalculator(...args) {
    return spawnSync(process.execPath, [calculatorPath, ...args], {
      encoding: 'utf8',
    });
  }

  test('prints a calculation result', () => {
    const result = runCalculator('2', '+', '3');

    expect(result.status).toBe(0);
    expect(result.stdout.trim()).toBe('5');
    expect(result.stderr).toBe('');
  });

  test('prints modulo, exponentiation, and square root results', () => {
    const moduloResult = runCalculator('5', '%', '2');
    const powerResult = runCalculator('2', '^', '3');
    const squareRootResult = runCalculator('sqrt', '16');

    expect(moduloResult.status).toBe(0);
    expect(moduloResult.stdout.trim()).toBe('1');
    expect(powerResult.status).toBe(0);
    expect(powerResult.stdout.trim()).toBe('8');
    expect(squareRootResult.status).toBe(0);
    expect(squareRootResult.stdout.trim()).toBe('4');
  });

  test('reports a negative square root with a non-zero exit status', () => {
    const result = runCalculator('sqrt', '-1');

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Square root of a negative number');
  });

  test('reports division by zero with a non-zero exit status', () => {
    const result = runCalculator('10', '/', '0');

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Division by zero');
  });

  test('rejects non-numeric operands', () => {
    const result = runCalculator('ten', '+', '2');

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Both operands must be valid finite numbers.');
  });

  test('shows usage when arguments are missing', () => {
    const result = runCalculator('2', '+');

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Usage:');
  });
});
