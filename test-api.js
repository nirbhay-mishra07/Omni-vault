const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:8081/api/v1';
let token = '';

async function runTests() {
    console.log("=== Testing Backend APIs ===");

    // 1. Signup
    console.log("\n[1] Testing Signup...");
    const signupData = { name: "Test User", email: `test${Date.now()}@example.com`, password: "password123" };
    try {
        const signupRes = await fetch(`${BASE_URL}/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(signupData)
        });
        const text = await signupRes.text();
        let signupJson;
        try { signupJson = JSON.parse(text); } catch(e) { console.error("Raw response:", text); throw e; }
        
        if (signupRes.ok && signupJson.token) {
            console.log("✅ Signup successful! Token received.");
            token = signupJson.token;
        } else {
            console.error("❌ Signup failed:", signupJson);
            return;
        }
    } catch (e) {
        console.error("❌ Signup request failed:", e);
        return;
    }

    // 2. Login
    console.log("\n[2] Testing Login...");
    try {
        const loginRes = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: signupData.email, password: signupData.password })
        });
        const loginJson = await loginRes.json();
        if (loginRes.ok && loginJson.token) {
            console.log("✅ Login successful! Token verified.");
        } else {
            console.error("❌ Login failed:", loginJson);
            return;
        }
    } catch (e) {
        console.error("❌ Login request failed:", e);
        return;
    }

    // Create a dummy file for upload
    const dummyContent = 'Hello, OmniVault! This is a test file to verify encryption, compression, and deduplication.';
    const filePath = path.join(__dirname, 'test-file.txt');
    fs.writeFileSync(filePath, dummyContent);

    // 3. Upload File
    console.log("\n[3] Testing Upload...");
    let fileId = '';
    try {
        const formData = new FormData();
        const fileBlob = new Blob([dummyContent], { type: 'text/plain' });
        formData.append('chunk', fileBlob, 'test-file.txt');

        const uploadRes = await fetch(`${BASE_URL}/files/upload/chunk`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` },
            body: formData
        });
        const uploadJson = await uploadRes.json();
        
        if (uploadRes.ok && uploadJson.id) {
            console.log("✅ Upload successful! File ID:", uploadJson.id);
            fileId = uploadJson.id;
            console.log("   SHA-256 Hash:", uploadJson.sha256);
            console.log("   Deduplicated:", uploadJson.deduplicated);
        } else {
            console.error("❌ Upload failed:", uploadJson);
            return;
        }
    } catch (e) {
        console.error("❌ Upload request failed:", e);
        return;
    }

    // 4. List Files
    console.log("\n[4] Testing List Files...");
    try {
        const listRes = await fetch(`${BASE_URL}/files`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const listJson = await listRes.json();
        if (listRes.ok && Array.isArray(listJson) && listJson.length > 0) {
            console.log(`✅ List successful! Found ${listJson.length} files.`);
        } else {
            console.error("❌ List Files failed:", listJson);
        }
    } catch (e) {
        console.error("❌ List Files request failed:", e);
    }

    // 5. Download File
    console.log("\n[5] Testing Download File...");
    try {
        const downloadRes = await fetch(`${BASE_URL}/files/${fileId}/download`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (downloadRes.ok) {
            const downloadedText = await downloadRes.text();
            if (downloadedText === dummyContent) {
                console.log("✅ Download successful! File integrity verified (content matches).");
            } else {
                console.error("❌ Download failed: Content mismatch!");
                console.log("Expected:", dummyContent);
                console.log("Got:", downloadedText);
            }
        } else {
            console.error("❌ Download request failed with status:", downloadRes.status);
        }
    } catch (e) {
        console.error("❌ Download request failed:", e);
    }
    
    // Cleanup
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    console.log("\n=== Backend Test Complete ===");
}

runTests();
