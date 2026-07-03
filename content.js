// ==========================================
// CUSTOM OPTIONS (Hardcoded Configurations)
// ==========================================
const LOCAL_BASE_PATH = "/Users/username/github"; // REPLACE 'username' WITH YOUR MAC SYSTEM USERNAME

// ==========================================
// CORE INTEGRATION ENGINE
// ==========================================
function injectIDEButton() {
    // Prevent duplicate button injections if the script fires multiple times
    if (document.getElementById('github-local-ide-btn')) return;

    // Target the primary GitHub filename and copy/permalink bar container
    const fileHeader = document.querySelector('.js-permalink-replaceable-link');
    if (!fileHeader) return;

    // Parse repository details directly from the active window location path
    const urlParts = window.location.pathname.split('/');
    const repoName = urlParts[2]; // Extracts the specific Repository directory folder name
    const filePath = urlParts.slice(5).join('/'); // Extracts relative directory mapping and file extension

    // Target tracking parameters down to the exact highlighted code row number
    const hash = window.location.hash;
    const lineNumber = hash && hash.startsWith('#L') ? hash.replace('#L', '') : '1';

    // Formulate final absolute local storage targets for macOS
    const fullLocalPath = `${LOCAL_BASE_PATH}/${repoName}/${filePath}`;

    // Deep Linking Protocol payloads
    const pycharmUri = `pycharm://open?file=${fullLocalPath}&line=${lineNumber}`;
    const cursorUri = `vscode://file/${fullLocalPath}:${lineNumber}`; // Cursor shares vscode standard schemes

    // Build the visual container button anchor
    const btn = document.createElement('a');
    btn.id = 'github-local-ide-btn';
    btn.title = 'Open this file in PyCharm (Fallback: Cursor)';
    btn.style.cssText = `
        display: inline-flex;
        align-items: center;
        margin-left: 12px;
        padding: 3px 8px;
        font-size: 12px;
        font-weight: 500;
        color: #2429f2;
        background-color: #f6f8fa;
        border: 1px solid #d0d7de;
        border-radius: 6px;
        cursor: pointer;
        text-decoration: none;
        vertical-align: middle;
        transition: background 0.2s;
    `;
    
    // Inject custom minimal PyCharm SVG styling representation into the tag layout
    btn.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 32 32" style="margin-right: 5px;" xmlns="http://w3.org">
            <path d="M30 0H2c-1.1 0-2 .9-2 2v28c0 1.1.9 2 2 2h28c1.1 0 2-.9 2-2V2c0-1.1-.9-2-2-2z" fill="#000000"/>
            <path d="M28 4H4v24h24V4z" fill="#000000"/>
            <path d="M12.2 11.5H7.5v9h1.7v-2.9h3c1.6 0 2.8-.9 2.8-3.1s-1.2-3-2.8-3zm-.2 4.4H9.2v-2.7h2.8c.8 0 1.3.3 1.3 1.3s-.5 1.4-1.3 1.4zM16.5 15.1h4.6v1.6h-4.6z" fill="#FFFFFF"/>
            <path d="M24.5 16.5c0 1.2-.5 2.1-1.4 2.6l1.6 2.4h-2l-1.3-2.1h-1.2v2.1h-1.7v-9h3.4c2 0 2.6 1.1 2.6 2.4 0 .9-.3 1.4-.9 1.6zm-3.1-1.5h1.5c.6 0 .9-.3.9-.9s-.3-.9-.9-.9h-1.5v1.8z" fill="#FFFFFF"/>
        </svg>
        Open File
    `;

    // Handle Hover Interaction styling
    btn.onmouseover = () => btn.style.backgroundColor = '#eaeef2';
    btn.onmouseout = () => btn.style.backgroundColor = '#f6f8fa';

    // Application routing fallback trigger mechanism
    btn.addEventListener('click', (e) => {
        e.preventDefault();

        let pycharmOpened = false;
        
        // Window blur event detects if the OS actively switched focus to a native desktop application
        const handleBlur = () => {
            pycharmOpened = true;
        };
        window.addEventListener('blur', handleBlur);

        // Attempt launching PyCharm
        window.location.href = pycharmUri;

        // If system focus hasn't shifted after 600ms, assume PyCharm failure and launch Cursor
        setTimeout(() => {
            window.removeEventListener('blur', handleBlur);
            if (!pycharmOpened) {
                console.log("PyCharm protocol call unresolved. Routing file target to Cursor...");
                window.location.href = cursorUri;
            }
        }, 600);
    });

    // Append the button directly to the DOM right next to the path header element link
    fileHeader.parentNode.insertBefore(btn, fileHeader.nextSibling);
}

// Initialize execution monitoring
injectIDEButton();

// Handle GitHub single-page application dynamic ajax page navigations
const observer = new MutationObserver(() => injectIDEButton());
observer.observe(document.body, { childList: true, subtree: true });
