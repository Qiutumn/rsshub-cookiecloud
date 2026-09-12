export default {
    "BILIBILI_COOKIE": [
        {
            "domain": "bilibili.com",
            "keyName": function (query) {
                const uid = query({
                    "domain": "bilibili.com",
                    "name": "DedeUserID"
                });
                if (typeof uid !== 'string' || !/^\d+$/.test(uid)) {
                    return undefined;
                }
                return `BILIBILI_COOKIE_${uid}`;
            }
        }
    ]
}
