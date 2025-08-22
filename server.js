const http = require("http");
const https = require("https");

const PORT = 3000;

// Basic server
http.createServer((req, res) => {

    if (req.method === "GET" && req.url === "/getTimeStories") {

        // Grabbing HTML from time.com
        https.get("https://time.com", (response) => {
            let rawHtml = "";

            response.on("data", (piece) => {
                rawHtml += piece;
            });

            response.on("end", () => {
                const collectedStories = [];
                let cursor = 0;
                
                while (collectedStories.length < 6) {
                    const artIdx = rawHtml.indexOf("<article", cursor);
                    if (artIdx === -1) break;

                    let hrefStart = rawHtml.indexOf('href="', artIdx);
                    if (hrefStart === -1) break;
                    hrefStart += 6;
                    const hrefEnd = rawHtml.indexOf('"', hrefStart);
                    const urlLink = rawHtml.substring(hrefStart, hrefEnd);

                    let spanPos = rawHtml.indexOf("<span", hrefEnd);
                    if (spanPos === -1) break;
                    spanPos = rawHtml.indexOf(">", spanPos) + 1;
                    const spanClose = rawHtml.indexOf("</span>", spanPos);

                    let headline = rawHtml.substring(spanPos, spanClose).trim();

                    if (/https:\/\/time\.com\/\d+/.test(urlLink) && headline) {
                        collectedStories.push({
                            title: headline,
                            link: urlLink
                        });
                    }

                    cursor = spanClose;
                }

                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify(collectedStories, null, 2));
            });

        }).on("error", (err) => {
            console.error("Something went wrong fetching time.com:", err);
            res.writeHead(500, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ error: "Failed to fetch stories from Time" }));
        });

    } else {
        res.writeHead(404, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "No such endpoint. Try /getTimeStories" }));
    }

}).listen(PORT, () => {
    console.log(`Server is up → http://localhost:${PORT}/getTimeStories`);
});