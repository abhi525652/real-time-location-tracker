const http = require('http');

function getNgrokUrl() {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 4041,
            path: '/api/tunnels',
            method: 'GET'
        };

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => {
                data += chunk;
            });
            res.on('end', () => {
                try {
                    const tunnels = JSON.parse(data);
                    if (tunnels.tunnels && tunnels.tunnels.length > 0) {
                        const publicUrl = tunnels.tunnels[0].public_url;
                        resolve(publicUrl);
                    } else {
                        reject('No tunnels found');
                    }
                } catch (e) {
                    reject(e);
                }
            });
        });

        req.on('error', reject);
        req.end();
    });
}

getNgrokUrl()
    .then(url => {
        console.log(`\n✅ Your ngrok public URL:\n\n${url}\n`);
        console.log(`📢 Share this URL with person B\n`);
    })
    .catch(err => {
        console.error('❌ ngrok is not running');
        console.error('Start ngrok with: ngrok http 3000');
    });
