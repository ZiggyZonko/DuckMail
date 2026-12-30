const deleteemailbutton = document.getElementById("DeleteButton");
const ducks = document.getElementById("duckSound");

document.querySelectorAll('table.interactive').forEach(table => {

    table.addEventListener('click', (event) => {

        const highlightedClass = 'highlighted';

        const isRow = el =>
            el.tagName === 'TR' &&
            el.parentElement.tagName === 'TBODY';

        const clickedRow = event.composedPath().find(isRow);

        if (!clickedRow) return;

        // Remove highlight from all rows
        table.querySelectorAll('tbody tr').forEach(row => {
            row.classList.remove(highlightedClass);
        });

        // Highlight clicked row
        clickedRow.classList.add(highlightedClass);
    });

    table.addEventListener('dblclick', (event) => {
            console.log("Row double-clicked, opening email...");
    });
});

deleteemailbutton.addEventListener('click', async () => {
    const selectedRow = document.querySelector('table.interactive tbody tr.highlighted');

    if (!selectedRow) {
        alert('Select an email to delete.');
        return;
    }

    let response;
    try {
        response = await fetch(`/emails/${encodeURIComponent(selectedRow.dataset.emailId)}`, {
            method: 'DELETE'
        });
    } catch (error) {
        console.error('Email deletion request failed:', error);
        alert('Could not reach the server. Please try again.');
        return;
    }

    if (!response.ok) {
        alert('Could not delete the email. Please try again.');
        return;
    }

    selectedRow.remove();
    ducks.currentTime = 0;
    ducks.play();
});