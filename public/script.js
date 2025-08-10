document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('scriptForm');
    const generateBtn = document.getElementById('generateBtn');
    const loading = document.getElementById('loading');
    const result = document.getElementById('result');
    const scriptOutput = document.getElementById('scriptOutput');
    const copyBtn = document.getElementById('copyBtn');
    const error = document.getElementById('error');

    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const environment = document.getElementById('environment').value;
        const task = document.getElementById('task').value;

        if (!environment || !task.trim()) {
            showError('Please select an environment and enter a task description.');
            return;
        }

        // Show loading state
        hideAll();
        loading.classList.remove('hidden');
        generateBtn.disabled = true;
        generateBtn.textContent = 'Generating...';

        try {
            const response = await fetch('/api/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ environment, task })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to generate script');
            }

            // Show result
            hideAll();
            scriptOutput.textContent = data.script;
            result.classList.remove('hidden');

        } catch (err) {
            console.error('Error:', err);
            hideAll();
            showError('Failed to generate script. Please try again.');
        } finally {
            generateBtn.disabled = false;
            generateBtn.textContent = 'Generate Script';
        }
    });

    copyBtn.addEventListener('click', async function() {
        try {
            await navigator.clipboard.writeText(scriptOutput.textContent);
            copyBtn.textContent = 'Copied!';
            setTimeout(() => {
                copyBtn.textContent = 'Copy to Clipboard';
            }, 2000);
        } catch (err) {
            console.error('Copy failed:', err);
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = scriptOutput.textContent;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            copyBtn.textContent = 'Copied!';
            setTimeout(() => {
                copyBtn.textContent = 'Copy to Clipboard';
            }, 2000);
        }
    });

    function hideAll() {
        loading.classList.add('hidden');
        result.classList.add('hidden');
        error.classList.add('hidden');
    }

    function showError(message) {
        hideAll();
        error.textContent = message;
        error.classList.remove('hidden');
    }
});