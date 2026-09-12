import assert from 'node:assert/strict';
import test from 'node:test';
import CryptoJS from 'crypto-js';

process.env.COOKIE_CLOUD_HOST = 'http://unused.invalid';
process.env.COOKIE_CLOUD_UUID = 'test-only';
process.env.COOKIE_CLOUD_PASSWORD = 'test-only';
process.env.COOKIE_CLOUD_DEBUG = 'false';

const { createCookieCloudSyncJob } = await import('../libs/cookie-cloud.js');
const { cookieMap } = await import('../libs/cookies.js');
cookieMap.set('TEST_EXACT_COOKIE', [{ domain: 'bilibili.com', name: 'DedeUserID' }]);

test('only an exact numeric DedeUserID produces a Bilibili account key', async () => {
    const originalFetch = globalThis.fetch;
    const clear = () => {
        for (const key of Object.keys(process.env)) {
            if (key.startsWith('BILIBILI_COOKIE_') || key === 'TEST_EXACT_COOKIE') {
                delete process.env[key];
            }
        }
    };
    try {
        for (const uid of [undefined, 'invalid-user-id', '123456']) {
            clear();
            const cookies = [{ domain: 'www.bilibili.com', name: 'ordinary', value: 'ordinary-value' }];
            if (uid !== undefined) cookies.push({ domain: '.bilibili.com', name: 'DedeUserID', value: uid });
            const key = CryptoJS.MD5('test-only-test-only').toString().substring(0, 16);
            const encrypted = CryptoJS.AES.encrypt(JSON.stringify({ cookie_data: { 'bilibili.com': cookies } }), key).toString();
            globalThis.fetch = async () => ({ json: async () => ({ encrypted }) });
            await createCookieCloudSyncJob(true);
            assert.equal(process.env.TEST_EXACT_COOKIE, uid);
            const accountKeys = Object.keys(process.env).filter(key => key.startsWith('BILIBILI_COOKIE_'));
            assert.deepEqual(accountKeys, uid === '123456' ? ['BILIBILI_COOKIE_123456'] : []);
            if (uid === '123456') assert.match(process.env.BILIBILI_COOKIE_123456, /DedeUserID=123456;/);
        }
    } finally {
        globalThis.fetch = originalFetch;
        clear();
    }
});
