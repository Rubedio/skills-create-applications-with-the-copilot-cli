#!/usr/bin/env node
'use strict';

function modulo(a, b) {
  if (b === 0) {
    throw new Error('Modulo by zero is not allowed.');
  }
  return a % b;
}

function power(base, exponent) {
  return base ** exponent;
}

function squareRoot(n) {
  if (n < 0) {
    throw new Error('Square root of a negative number is not allowed.');
  }
  return Math.sqrt(n);
}

// Supported operations: addition (+), subtraction (-), multiplication (* or ×),
// division (/ or ÷), modulo (%), and exponentiation (^ or **).
function calculate(left, operator, right) {
  switch (operator) {
    case '+':
      return left + right;
    case '-':
      return left - right;
    case '*':
    case '×':
      return left * right;
    case '/':
    case '÷':
      if (right === 0) {
        throw new Error('Division by zero is not allowed.');
      }
      return left / right;
    case '%':
      return modulo(left, right);
    case '^':
    case '**':
      return power(left, right);
    default:
      throw new Error(`Unsupported operation: ${operator}`);
  }
}

function main(args) {
  if (args.length === 2 && args[0] === 'sqrt') {
    const number = Number(args[1]);
    if (!Number.isFinite(number)) {
      throw new Error('The operand must be a valid finite number.');
    }
    console.log(squareRoot(number));
    return;
  }

  if (args.length !== 3) {
    throw new Error("Usage: node src/calculator.js <number> <+|-|'*'|×|/|÷|%|^|'**'> <number> | sqrt <number>");
  }

  const [leftInput, operator, rightInput] = args;
  const left = Number(leftInput);
  const right = Number(rightInput);

  if (!Number.isFinite(left) || !Number.isFinite(right)) {
    throw new Error('Both operands must be valid finite numbers.');
  }

  console.log(calculate(left, operator, right));
}

if (require.main === module) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { calculate, modulo, power, squareRoot };
