import { neon } from '@netlify/neon';
const sql = neon(); // automatically uses env NETLIFY_DATABASE_URL
const [post] = await sql`SELECT * FROM posts WHERE id = ${postId}`;

const display = document.getElementById('display');
const buttons = document.querySelectorAll('.btn');
let current = '';
let resetNext = false;

// Utility for safe eval (basic arithmetic only)
function calculate(expr) {
    try {
        // Replace custom operator symbols with real ones
        expr = expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
        // Remove trailing operators
        expr = expr.replace(/[\+\-\*\/\.]+$/, '');
        // Replace percentage with division by 100
        expr = expr.replace(/(\d+(\.\d+)?)%/g, (_, num) => (parseFloat(num) / 100).toString());

        // Only allow numbers, operators, decimals, parentheses
        if (!/^[-+*/%.()\d\s]+$/.test(expr)) return 'Err';
        if (!expr.trim()) return '0';

        let result = eval(expr);
        if (typeof result === 'number' && isFinite(result)) {
            return Math.round(result * 100000000) / 100000000;
        }
        return 'Err';
    } catch {
        return 'Err';
    }
}

// Button click handler
buttons.forEach(btn => {
    btn.addEventListener('click', () => {
        const value = btn.dataset.value;
        const action = btn.dataset.action;

        if (action === 'clear') {
            current = '';
            display.textContent = '0';
            resetNext = false;
        } else if (action === 'delete') {
            if (resetNext) {
                current = '';
                display.textContent = '0';
                resetNext = false;
            } else {
                current = current.slice(0, -1);
                display.textContent = current || '0';
            }
        } else if (action === 'equals') {
            if (current) {
                let result = calculate(current);
                display.textContent = result;
                current = result === 'Err' ? '' : result.toString();
                resetNext = true;
            }
        } else if (value) {
            if (resetNext && !['+', '-', '*', '/', '%', '.', '×', '÷', '−'].includes(value)) {
                current = '';
                resetNext = false;
            }
            // Prevent consecutive operators
            if (
                ['+', '-', '*', '/', '.', '%'].includes(value) &&
                ['+', '-', '*', '/', '.', '%', '×', '÷', '−'].includes(current.slice(-1))
            ) {
                return;
            }
            current += value;
            display.textContent = current || '0';
        }
    });
});