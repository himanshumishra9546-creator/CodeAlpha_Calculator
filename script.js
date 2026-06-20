/* ====================================
   CALCULATOR APPLICATION
   ====================================
   Professional Calculator with advanced features
   Features: History, Keyboard support, Error handling
   ===================================== */

class Calculator {
    constructor() {
        // DOM Elements
        this.expressionDisplay = document.querySelector('.expression');
        this.resultDisplay = document.querySelector('.result');
        this.historyList = document.querySelector('.history-list');
        this.clearHistoryBtn = document.querySelector('.btn-clear-history');

        // State
        this.expression = '0';
        this.result = '0';
        this.lastOperator = null;
        this.history = [];
        this.parenthesesCount = 0;

        // Configuration
        this.maxDisplayLength = 50;
        this.maxHistoryItems = 50;

        // Initialize
        this.init();
    }

    /**
     * Initialize the calculator
     */
    init() {
        this.loadHistory();
        this.attachEventListeners();
        this.setupKeyboardSupport();
        this.updateDisplay();
    }

    /**
     * Attach event listeners to all buttons
     */
    attachEventListeners() {
        // Number buttons
        document.querySelectorAll('.btn-number').forEach(btn => {
            btn.addEventListener('click', () => this.handleNumber(btn.dataset.number));
        });

        // Operator buttons
        document.querySelectorAll('.btn-operator').forEach(btn => {
            btn.addEventListener('click', () => this.handleOperator(btn.dataset.operator));
        });

        // Function buttons
        document.querySelectorAll('.btn-function').forEach(btn => {
            btn.addEventListener('click', () => this.handleFunction(btn.dataset.action));
        });

        // Equals button
        document.querySelector('[data-action="equals"]').addEventListener('click', () => this.calculate());

        // Clear history button
        this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());

        // History items
        this.attachHistoryListeners();
    }

    /**
     * Setup keyboard support
     */
    setupKeyboardSupport() {
        document.addEventListener('keydown', (e) => {
            const key = e.key;

            // Number keys
            if (/^[0-9.]$/.test(key)) {
                e.preventDefault();
                this.handleNumber(key);
            }

            // Operators
            if (key === '+' || key === '-' || key === '*' || key === '/') {
                e.preventDefault();
                // Convert * to *, / to /
                const operator = key === '*' ? '*' : key === '/' ? '/' : key;
                this.handleOperator(operator);
            }

            // Modulo
            if (key === '%') {
                e.preventDefault();
                this.handleOperator('%');
            }

            // Enter or = to calculate
            if (key === 'Enter' || key === '=') {
                e.preventDefault();
                this.calculate();
            }

            // Backspace to delete
            if (key === 'Backspace') {
                e.preventDefault();
                this.handleFunction('delete');
            }

            // Escape to clear
            if (key === 'Escape') {
                e.preventDefault();
                this.handleFunction('clear');
            }

            // Parentheses
            if (key === '(') {
                e.preventDefault();
                this.addOpenParenthesis();
            }

            if (key === ')') {
                e.preventDefault();
                this.addCloseParenthesis();
            }

            // Caret for power
            if (key === '^') {
                e.preventDefault();
                this.handleOperator('^');
            }
        });
    }

    /**
     * Handle number input
     * @param {string} number - The number to add
     */
    handleNumber(number) {
        // Prevent multiple leading zeros
        if (this.expression === '0' && number === '0') {
            return;
        }

        // Reset expression if it was a calculation result
        if (this.expression === this.result && this.result !== '0') {
            this.expression = '';
        }

        // Handle decimal point
        if (number === '.') {
            // Check if decimal already exists in current number
            const currentNumber = this.getCurrentNumber();
            if (currentNumber.includes('.')) {
                return;
            }
            this.expression += number;
        } else {
            // Replace initial zero with new number
            if (this.expression === '0') {
                this.expression = number;
            } else {
                this.expression += number;
            }
        }

        // Limit display length
        if (this.expression.length > this.maxDisplayLength) {
            this.expression = this.expression.slice(0, this.maxDisplayLength);
        }

        this.updateDisplay();
    }

    /**
     * Handle operator input
     * @param {string} operator - The operator to add
     */
    handleOperator(operator) {
        // Prevent multiple consecutive operators
        if (this.endsWithOperator()) {
            // Allow replacing the operator
            this.expression = this.expression.slice(0, -1) + operator;
        } else if (this.expression === '0' && operator === '-') {
            // Allow negative numbers
            this.expression = operator;
        } else if (this.expression !== '0') {
            this.expression += operator;
        }

        this.lastOperator = operator;
        this.updateDisplay();
    }

    /**
     * Handle special functions
     * @param {string} action - The action to perform
     */
    handleFunction(action) {
        switch (action) {
            case 'clear':
                this.clear();
                break;
            case 'delete':
                this.delete();
                break;
            case 'toggle-sign':
                this.toggleSign();
                break;
            case 'square':
                this.square();
                break;
            case 'sqrt':
                this.squareRoot();
                break;
            case 'power':
                this.handleOperator('^');
                break;
            case 'parentheses':
                this.toggleParentheses();
                break;
            case 'equals':
                this.calculate();
                break;
        }
    }

    /**
     * Clear all values
     */
    clear() {
        this.expression = '0';
        this.result = '0';
        this.lastOperator = null;
        this.parenthesesCount = 0;
        this.updateDisplay();
    }

    /**
     * Delete the last character
     */
    delete() {
        if (this.expression.length === 1) {
            this.expression = '0';
        } else {
            // Track parentheses for deletion
            const lastChar = this.expression[this.expression.length - 1];
            if (lastChar === '(') {
                this.parenthesesCount--;
            } else if (lastChar === ')') {
                this.parenthesesCount++;
            }
            this.expression = this.expression.slice(0, -1);
        }

        this.updateDisplay();
    }

    /**
     * Toggle the sign of the current number
     */
    toggleSign() {
        const currentNumber = this.getCurrentNumber();

        if (currentNumber === '0' || currentNumber === '') {
            return;
        }

        // Get everything except the last number
        const prefix = this.expression.slice(0, -currentNumber.length);

        // Toggle the sign
        if (currentNumber.startsWith('-')) {
            this.expression = prefix + currentNumber.slice(1);
        } else {
            this.expression = prefix + '-' + currentNumber;
        }

        this.updateDisplay();
    }

    /**
     * Square the last number
     */
    square() {
        try {
            const currentNumber = parseFloat(this.getCurrentNumber());
            if (isNaN(currentNumber)) {
                return;
            }

            const prefix = this.expression.slice(0, -this.getCurrentNumber().length);
            const squared = currentNumber * currentNumber;

            this.expression = prefix + this.formatNumber(squared);
            this.updateDisplay();
        } catch (e) {
            this.showError('Invalid operation');
        }
    }

    /**
     * Square root of the last number
     */
    squareRoot() {
        try {
            const currentNumber = parseFloat(this.getCurrentNumber());

            if (isNaN(currentNumber)) {
                return;
            }

            if (currentNumber < 0) {
                this.showError('Cannot get √ of negative');
                return;
            }

            const prefix = this.expression.slice(0, -this.getCurrentNumber().length);
            const sqrtResult = Math.sqrt(currentNumber);

            this.expression = prefix + this.formatNumber(sqrtResult);
            this.updateDisplay();
        } catch (e) {
            this.showError('Invalid operation');
        }
    }

    /**
     * Toggle parentheses
     */
    toggleParentheses() {
        // Determine whether to add open or close parenthesis
        if (this.shouldAddOpenParenthesis()) {
            this.addOpenParenthesis();
        } else {
            this.addCloseParenthesis();
        }
    }

    /**
     * Add open parenthesis
     */
    addOpenParenthesis() {
        if (this.expression === '0') {
            this.expression = '(';
        } else if (this.endsWithOperator() || this.expression.endsWith('(')) {
            this.expression += '(';
        } else {
            this.expression += '*(';
        }

        this.parenthesesCount++;
        this.updateDisplay();
    }

    /**
     * Add close parenthesis
     */
    addCloseParenthesis() {
        if (this.parenthesesCount > 0 && !this.endsWithOperator() && !this.expression.endsWith('(')) {
            this.expression += ')';
            this.parenthesesCount--;
            this.updateDisplay();
        }
    }

    /**
     * Determine if we should add an open parenthesis
     */
    shouldAddOpenParenthesis() {
        return this.parenthesesCount === 0 || 
               this.endsWithOperator() || 
               this.expression.endsWith('(');
    }

    /**
     * Calculate the result
     */
    calculate() {
        try {
            // Close any open parentheses
            while (this.parenthesesCount > 0) {
                this.expression += ')';
                this.parenthesesCount--;
            }

            // Check for invalid expressions
            if (this.expression === '0' || this.expression === '' || this.endsWithOperator()) {
                return;
            }

            // Evaluate the expression
            const result = this.evaluateExpression(this.expression);

            // Add to history
            this.addToHistory(this.expression, result);

            // Update state
            this.result = this.formatNumber(result);
            this.expression = this.result;

            this.updateDisplay();
        } catch (error) {
            this.showError('Invalid expression');
            this.expression = '0';
            this.result = '0';
            this.updateDisplay();
        }
    }

    /**
     * Evaluate mathematical expression safely
     * @param {string} expr - The expression to evaluate
     * @returns {number} The result
     */
    evaluateExpression(expr) {
        // Replace custom symbols with JavaScript operators
        let sanitized = expr
            .replace(/×/g, '*')
            .replace(/÷/g, '/')
            .replace(/−/g, '-')
            .replace(/\^/g, '**');

        // Security: Only allow valid characters
        if (!/^[0-9+\-*/.()%** ]+$/.test(sanitized)) {
            throw new Error('Invalid characters in expression');
        }

        // Check for division by zero
        if (/\/\s*0(?!\d)/.test(sanitized)) {
            throw new Error('Division by zero');
        }

        // Evaluate using Function constructor for safety
        try {
            const result = Function('"use strict"; return (' + sanitized + ')')();

            if (!isFinite(result)) {
                throw new Error('Result is not finite');
            }

            return result;
        } catch (e) {
            throw new Error('Mathematical error');
        }
    }

    /**
     * Format number for display
     * @param {number} num - The number to format
     * @returns {string} Formatted number
     */
    formatNumber(num) {
        // Handle very large or very small numbers
        if (Math.abs(num) > 1e10) {
            return num.toExponential(6);
        }

        // Round to avoid floating point errors
        const rounded = Math.round(num * 1000000) / 1000000;

        // Convert to string, remove trailing zeros
        let str = rounded.toString();

        // Limit decimal places for display
        if (str.includes('.')) {
            str = str.replace(/\.?0+$/, '');
        }

        return str;
    }

    /**
     * Get the current number being edited
     * @returns {string} The current number
     */
    getCurrentNumber() {
        // Split by operators and get the last part
        const parts = this.expression.split(/[+\-*/%^]/);
        return parts[parts.length - 1].trim();
    }

    /**
     * Check if expression ends with an operator
     * @returns {boolean} True if ends with operator
     */
    endsWithOperator() {
        return /[+\-*/%^]$/.test(this.expression);
    }

    /**
     * Update the display
     */
    updateDisplay() {
        let displayExpr = this.expression;

        // Truncate if too long
        if (displayExpr.length > this.maxDisplayLength) {
            displayExpr = '...' + displayExpr.slice(-this.maxDisplayLength + 3);
        }

        this.expressionDisplay.textContent = displayExpr;
        this.resultDisplay.textContent = this.result;
    }

    /**
     * Show error message (temporary)
     * @param {string} message - Error message
     */
    showError(message) {
        this.resultDisplay.textContent = message;
        this.resultDisplay.classList.add('error');

        setTimeout(() => {
            this.resultDisplay.classList.remove('error');
            this.updateDisplay();
        }, 2000);
    }

    /**
     * Add calculation to history
     * @param {string} expression - The expression
     * @param {number} result - The result
     */
    addToHistory(expression, result) {
        const historyItem = {
            expression: expression,
            result: this.formatNumber(result),
            timestamp: new Date().getTime()
        };

        // Add to beginning of array
        this.history.unshift(historyItem);

        // Limit history size
        if (this.history.length > this.maxHistoryItems) {
            this.history.pop();
        }

        // Save to storage
        this.saveHistory();

        // Update UI
        this.renderHistory();
    }

    /**
     * Render history items in the UI
     */
    renderHistory() {
        if (this.history.length === 0) {
            this.historyList.innerHTML = '<div class="history-empty">No history yet</div>';
            return;
        }

        this.historyList.innerHTML = this.history
            .map((item, index) => `
                <div class="history-item" data-index="${index}">
                    <div class="history-item-expression">${this.escapeHtml(item.expression)}</div>
                    <div class="history-item-result">= ${this.escapeHtml(item.result)}</div>
                </div>
            `)
            .join('');

        // Attach click listeners
        this.attachHistoryListeners();
    }

    /**
     * Attach listeners to history items
     */
    attachHistoryListeners() {
        document.querySelectorAll('.history-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const index = e.currentTarget.dataset.index;
                this.loadHistoryItem(parseInt(index));
            });
        });
    }

    /**
     * Load a history item into the expression
     * @param {number} index - Index in history
     */
    loadHistoryItem(index) {
        if (index >= 0 && index < this.history.length) {
            this.expression = this.history[index].expression;
            this.result = this.history[index].result;
            this.updateDisplay();
        }
    }

    /**
     * Clear all history
     */
    clearHistory() {
        if (confirm('Clear all calculation history?')) {
            this.history = [];
            this.saveHistory();
            this.renderHistory();
        }
    }

    /**
     * Save history to localStorage
     */
    saveHistory() {
        try {
            localStorage.setItem('calculatorHistory', JSON.stringify(this.history));
        } catch (e) {
            console.warn('Could not save history to localStorage:', e);
        }
    }

    /**
     * Load history from localStorage
     */
    loadHistory() {
        try {
            const saved = localStorage.getItem('calculatorHistory');
            if (saved) {
                this.history = JSON.parse(saved);
                this.renderHistory();
            }
        } catch (e) {
            console.warn('Could not load history from localStorage:', e);
            this.history = [];
        }
    }

    /**
     * Escape HTML to prevent XSS
     * @param {string} text - Text to escape
     * @returns {string} Escaped text
     */
    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }
}

/* ====================================
   INITIALIZATION
   ===================================== */

// Initialize calculator when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.calculator = new Calculator();
});

// Prevent accidental navigation
window.addEventListener('beforeunload', (e) => {
    // Only prevent if there's unsaved calculation
    if (window.calculator && window.calculator.expression !== '0') {
        // Modern browsers ignore the message and show default message
        e.preventDefault();
        e.returnValue = '';
    }
});
