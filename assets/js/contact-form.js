const inquiry = document.querySelector('#contact-form');
const topic = inquiry.elements.topic;
const requestedTopic = new URLSearchParams(window.location.search).get('topic');

if ([...topic.options].some(option => option.value === requestedTopic)) {
    topic.value = requestedTopic;
}

const send = inquiry.querySelector('button[type="submit"]');
const feedback = inquiry.querySelector('.form-feedback');
const sendLabel = send.textContent;

inquiry.addEventListener('submit', async event => {
    event.preventDefault();
    if (send.disabled) return;

    send.disabled = true;
    send.textContent = inquiry.dataset.sending;
    feedback.dataset.state = '';
    feedback.textContent = inquiry.dataset.sending;

    try {
        const response = await fetch(inquiry.action, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(Object.fromEntries(new FormData(inquiry)))
        });
        if (!response.ok || !(await response.json()).success) throw new Error('Contact submission failed');
        feedback.dataset.state = 'success';
        feedback.textContent = inquiry.dataset.success;
        inquiry.reset();
        if (requestedTopic && [...topic.options].some(option => option.value === requestedTopic)) {
            topic.value = requestedTopic;
        }
    } catch {
        feedback.dataset.state = 'error';
        feedback.textContent = inquiry.dataset.error;
    } finally {
        send.disabled = false;
        send.textContent = sendLabel;
    }
});
