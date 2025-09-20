document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('career-form');
    const outputContainer = document.getElementById('output-container');
    const submitBtn = document.getElementById('submit-btn');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // 1. Get form data
        const formData = {
            jobField: document.getElementById('job-field').value,
            jobRole: document.getElementById('job-role').value,
            dreamCompany: document.getElementById('dream-company').value,
            education: document.getElementById('education').value,
            skills: document.getElementById('skills').value,
            goalType: document.getElementById('goal-type').value,
            prepTime: document.getElementById('prep-time').value,
        };

        // 2. Show loading state
        submitBtn.disabled = true;
        submitBtn.textContent = 'Generating...';
        outputContainer.innerHTML = `<div class="loader">🧠 The AI is thinking... Please wait.</div>`;

        try {
            // 3. Send data to the backend
            const response = await fetch('http://localhost:5001/api/roadmap', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            if (!response.ok) {
                throw new Error('Network response was not ok');
            }

            const data = await response.json();
            
            // 4. Display the result
            displayRoadmap(data);

        } catch (error) {
            console.error('Error:', error);
            outputContainer.innerHTML = `<p style="color: red;">An error occurred. Please check the console and try again.</p>`;
        } finally {
            // 5. Reset button state
            submitBtn.disabled = false;
            submitBtn.textContent = 'Generate Roadmap';
        }
    });

    function displayRoadmap(data) {
        let html = '<h2>Your Personalized Roadmap</h2>';

        if (data.roadmap) {
            html += '<h3>🗺️ Step-by-Step Plan</h3><ul>';
            data.roadmap.forEach(step => {
                html += `<li><strong>${step.step_title}:</strong> ${step.action_items.join(', ')}</li>`;
            });
            html += '</ul>';
        }

        if (data.skills_to_improve) {
            html += '<h3>🚀 Skills to Improve</h3><ul>';
            data.skills_to_improve.forEach(skill => {
                html += `<li><strong>${skill.skill_name}:</strong> ${skill.reason}</li>`;
            });
            html += '</ul>';
        }
        
        if (data.certifications_and_labs) {
            html += '<h3>🎓 Certifications & Labs</h3><ul>';
            data.certifications_and_labs.forEach(cert => {
                html += `<li><strong>${cert.name}</strong> (${cert.type})</li>`;
            });
            html += '</ul>';
        }

        if (data.top_companies) {
            html += '<h3>🏢 Top Companies to Target</h3><ul>';
            data.top_companies.forEach(company => {
                html += `<li>${company}</li>`;
            });
            html += '</ul>';
        }

        outputContainer.innerHTML = html;
    }
});
