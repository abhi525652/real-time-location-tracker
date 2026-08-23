const ngrok = require('ngrok');

(async function() {
    try {
        const url = await ngrok.connect(3000);
        console.log(`\n✅ ngrok tunnel created!`);
        console.log(`\n🔗 PUBLIC URL: ${url}`);
        console.log(`\n📢 Share this URL with person B:\n${url}\n`);
        console.log(`Press Ctrl+C to stop ngrok tunnel\n`);
        
        // Keep the tunnel open
        process.on('SIGINT', async () => {
            await ngrok.disconnect();
            console.log('\n✅ Tunnel closed');
            process.exit(0);
        });
        
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
})();
